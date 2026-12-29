import test from 'node:test'
import assert from 'node:assert/strict'
import {newsletterMessage} from './newsletter-message.mjs'
import {dispatchEdition,dispatchReadyEditions} from './newsletter-delivery.mjs'
import {sendOperationalEmail} from './operational-email.mjs'

const item={id:'video:new',kind:'video',title:'Learn & practice',url:'https://aiconfidenceacademy.org/videos/#topic-new'}
const settings={delivery_enabled:true,mailing_address:'TEST ADDRESS — preview only',segment_id:'aca-segment',topic_id:'aca-topic'}
const first=new Date('2026-10-12T18:00:00Z')
const next=new Date('2026-10-13T18:00:00Z')
const edition=(values={})=>({week:'2026-10-05',status:'draft',dispatch_state:'pending',items:[item],attempt_count:0,updated_at:'2026-10-05T18:00:00Z',...values})
const draft=(row,values={})=>({id:row.broadcast_id,name:'ACA weekly learning '+row.week,segment_id:settings.segment_id,topic_id:settings.topic_id,
  ...newsletterMessage(row.items,settings.mailing_address),from:'ACA <updates@example.org>',status:'draft',sent_at:null,scheduled_at:null,...values})
const noAudience={statusCode:422,name:'validation_error',message:'The audience you are sending has no contacts. Before sending the Broadcast, add contacts to the audience'}
const fixture=(row,overrides={})=>{
  const counts={creates:0,sends:0,reads:0,lists:0,recipients:0}
  let status='draft'
  const config={testMode:true,db:editionDb(row),emailFrom:'ACA <updates@example.org>',resend:{
    broadcasts:{
      create:async p=>{counts.creates++;assert.equal(p.segmentId,settings.segment_id);assert.equal(p.topicId,settings.topic_id);assert.equal(p.send,false);return {data:{id:'broadcast-1'}}},
      get:async()=>{counts.reads++;return {data:draft(row,{status})}},
      send:async id=>{counts.sends++;status='queued';return {data:{id}}},
      list:async()=>{counts.lists++;return {data:{data:[],has_more:false}}},
      ...overrides,
    },
    get:async path=>{counts.recipients++;assert.match(path,/recipients\?type=sent&limit=1$/);return {data:{data:[],has_more:false}}},
  }}
  return {config,counts,setStatus:value=>{status=value}}
}
function editionDb(row) {
  return {from(table){assert.equal(table,'aca_newsletter_editions');let payload,filters=[]
    const q={update(v){payload=v;return q},eq(k,v){filters.push(r=>r[k]===v);return q},select(){return q},maybeSingle(){return q.then(r=>({...r,data:r.data[0]||null}))},then(resolve,reject){const matches=filters.every(f=>f(row));if(matches)Object.assign(row,payload);return Promise.resolve({data:matches?[row]:[],error:null}).then(resolve,reject)}};return q
  }}
}
test('update message uses Academy links, brand colors, physical footer, and native unsubscribe',()=>{
  const message=newsletterMessage([item],settings.mailing_address)
  assert.match(message.html,/#102d50/);assert.match(message.html,/#f7f2e6/)
  assert.match(message.html,/Learn &amp; practice/);assert.match(message.html,/RESEND_UNSUBSCRIBE_URL/)
  assert.match(message.text,/TEST ADDRESS/);assert.match(message.text,/do not affect enrollment/)
  assert.throws(()=>newsletterMessage([item],''),/mailing address/)
  assert.throws(()=>newsletterMessage([{...item,url:'https://elsewhere.example/'}],'address'),/Academy links/)
})
test('disabled delivery and missing address cannot send',async()=>{
  const config={resend:{broadcasts:{create:()=>assert.fail('not allowed')}}}
  assert.equal((await dispatchEdition(config,{items:[item]},{...settings,delivery_enabled:false})).held,'delivery_not_enabled')
  assert.equal((await dispatchEdition(config,{items:[item]},{...settings,mailing_address:''})).held,'mailing_address_required')
})
test('one broadcast is scoped to optional segment and topic and reused after submission',async()=>{
  const row=edition(),{config,counts}=fixture(row)
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).submitted,true)
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).submitted,true)
  assert.equal(counts.creates,1);assert.equal(counts.sends,1);assert.equal(row.broadcast_id,'broadcast-1')
})
test('an empty category is closed without creating or sending a broadcast',async()=>{
  const row=edition(),{config,counts}=fixture(row)
  assert.deepEqual(await dispatchEdition(config,{...row},settings,{eligible:false,now:first}),{skipped:true,reason:'no_opted_in_category_recipients'})
  assert.equal(row.status,'skipped');assert.equal(row.submitted_at,null);assert.equal(counts.creates,0);assert.equal(counts.sends,0)
})
test('the exact original provider no-audience 422 is correctly closed as unsent, not a failure',async()=>{
  const row=edition(),{config,counts}=fixture(row,{send:async()=>({error:noAudience})})
  const result=await dispatchEdition(config,{...row},settings,{now:first})
  assert.equal(result.skipped,true);assert.equal(result.reason,'provider_confirmed_no_eligible_recipients')
  assert.equal(row.status,'skipped');assert.equal(row.broadcast_id,'broadcast-1');assert.equal(row.submitted_at,null)
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).skipped,true);assert.equal(counts.creates,1)
})
test('uncertain creation discovers and reuses the matching provider draft without recreating it',async()=>{
  const row=edition();let creates=0
  const {config}=fixture(row,{create:async()=>{creates++;throw Error('network')},
    list:async()=>({data:{data:[{id:'recovered',name:'ACA weekly learning '+row.week}],has_more:false}}),
    get:async id=>({data:draft({...row,broadcast_id:id})}),send:async id=>({data:{id}})})
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'retry_scheduled')
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).submitted,true)
  assert.equal(creates,1);assert.equal(row.broadcast_id,'recovered')
})
test('unconfirmed creation is never blindly recreated, and bounded attempts escalate',async()=>{
  const row=edition();let creates=0
  const {config}=fixture(row,{create:async()=>{creates++;throw Error('network')}})
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'retry_scheduled')
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).held,'retry_scheduled')
  const failed=await dispatchEdition(config,{...row},settings,{now:new Date('2026-10-14T18:00:00Z')})
  assert.equal(failed.held,'needs_review');assert.ok(failed.newsletter_incident);assert.equal(creates,1)
})
test('concurrent worker cannot recreate an already claimed edition',async()=>{
  const row=edition({dispatch_state:'creating',attempt_count:1,updated_at:first.toISOString(),next_retry_at:new Date(first.getTime()+15*60000).toISOString()})
  const result=await dispatchEdition({db:editionDb(row),resend:{broadcasts:{create:()=>assert.fail('duplicate')}}},{...row},settings,{now:first})
  assert.equal(result.held,'retry_scheduled')
})
test('known rate-limit rejection retries later using the same broadcast',async()=>{
  const row=edition();let sends=0
  const {config,counts}=fixture(row,{send:async id=>++sends===1?{error:{statusCode:429,name:'rate_limit_exceeded'}}:{data:{id}}})
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'retry_scheduled')
  assert.equal(row.dispatch_state,'ready')
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'retry_scheduled');assert.equal(sends,1)
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).submitted,true)
  assert.equal(sends,2);assert.equal(counts.creates,1)
})
test('lost send response reconciles a queued broadcast without sending twice',async()=>{
  const row=edition();let sends=0,status='draft'
  const {config}=fixture(row,{get:async()=>({data:draft(row,{status})}),send:async()=>{sends++;status='queued';throw Error('response lost')}})
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'retry_scheduled')
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).submitted,true)
  assert.equal(sends,1)
})
test('stale sending draft checks for zero prior recipients and retries the identical broadcast once',async()=>{
  const row=edition();let sends=0
  const {config,counts}=fixture(row,{send:async id=>{sends++;if(sends===1)throw Error('network');return {data:{id}}}})
  assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'retry_scheduled')
  assert.equal((await dispatchEdition(config,{...row},settings,{now:next})).submitted,true)
  assert.equal(sends,2);assert.equal(counts.recipients,1);assert.equal(counts.creates,1)
})
test('ambiguous prior recipients or canceled broadcasts cannot be resent',async()=>{
  const row=edition({status:'approved',dispatch_state:'sending',broadcast_id:'recorded',attempt_count:1})
  const {config}=fixture(row,{send:()=>assert.fail('unsafe resend')})
  config.resend.get=async()=>({data:{data:[{id:'prior'}],has_more:false}})
  const result=await dispatchEdition(config,{...row},settings,{now:first})
  assert.equal(result.held,'needs_review');assert.equal(row.dispatch_state,'needs_review')
  assert.equal(row.broadcast_id,'recorded');assert.equal(row.submitted_at,undefined)
})
test('other permanent 422 failure is escalated, not mistaken for empty audience',async()=>{
  const row=edition(),{config}=fixture(row,{send:async()=>({error:{statusCode:422,name:'validation_error',message:'Invalid sender'}})})
  const result=await dispatchEdition(config,{...row},settings,{now:first})
  assert.equal(result.held,'needs_review');assert.equal(row.status,'approved');assert.ok(result.newsletter_incident)
})
test('pending unsubscribe or synchronization blocks dispatch',async()=>{
  const db={from(name){assert.equal(name,'aca_update_subscriptions');return {select(){return this},or(){return this},limit:async()=>({data:[{email:'pending@example.org'}]})}}}
  assert.equal((await dispatchReadyEditions({db},settings,'2026-10-12')).held,'subscriber_preferences_pending')
})
test('optional update opt-out does not gate portal, lesson, or payment notices',async()=>{
  let sent=0
  const db={from(name){assert.equal(name,'aca_email_events','operational sending must not depend on newsletter preferences');return {
    select(){return this},eq(){return this},maybeSingle:async()=>({data:null}),
    upsert(){return {select(){return this},single:async()=>({data:{id:'event',attempts:0}})}},
    update(){return {eq:async()=>({error:null})}},
  }}}
  for(const kind of ['enrollment_access','lesson_release','installment_reminder']) {
    await sendOperationalEmail({db,emailFrom:'ACA <notices@example.org>',resend:{emails:{send:async()=>{sent++;return {data:{id:'receipt'}}}}}},
      {eventKey:kind,templateKey:kind,to:'opted-out-of-news@example.org',subject:kind,html:'<p>Required account notice</p>'})
  }
  assert.equal(sent,3)
})

test('retired edition preserves its original recorded draft without provider or database writes',async()=>{
  const row={week:'2026-11-23:Books & Resources',status:'retired',dispatch_state:'retired',items:[item],broadcast_id:'historical-draft',submitted_at:null,last_error:'Original reconciliation warning'}
  const before=structuredClone(row)
  const config={db:{from:()=>assert.fail('retired edition must not write')},resend:{broadcasts:{
    create:()=>assert.fail('retired edition must not create'),get:()=>assert.fail('retired edition must not fetch'),send:()=>assert.fail('retired edition must not send'),
  }}}
  assert.deepEqual(await dispatchEdition(config,row,settings),{retired:true})
  assert.deepEqual(row,before)
})

test('recovery requires the original content and exact recipient routing, not merely the broadcast ID',async()=>{
 const row=edition({status:'approved',dispatch_state:'sending',broadcast_id:'recorded',attempt_count:1})
 const {config}=fixture(row,{get:async()=>({data:draft(row,{topic_id:'wrong-category'})}),send:()=>assert.fail('wrong audience')})
 assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).held,'needs_review')
})
test('two workers claiming the same pending edition can create and submit only one broadcast',async()=>{
 const row=edition(),{config,counts}=fixture(row)
 const snapshot={...row}
 const outcomes=await Promise.all([dispatchEdition(config,{...snapshot},settings,{now:first}),dispatchEdition(config,{...snapshot},settings,{now:first})])
 assert.equal(counts.creates,1);assert.equal(counts.sends,1)
 assert.equal(outcomes.filter(x=>x.submitted).length,1)
})
test('provider accepted work is reconciled even if the previous response was ambiguous or status was recorded for review',async()=>{
 const row=edition({status:'approved',dispatch_state:'needs_review',broadcast_id:'recorded',last_error:'Delivery response uncertain'})
 const {config,counts}=fixture(row)
 config.resend.broadcasts.get=async()=>({data:draft(row,{status:'sent',sent_at:'2026-10-12T17:00:00Z'})})
 const result=await dispatchEdition(config,{...row},settings,{now:first})
 assert.equal(result.submitted,true);assert.equal(counts.sends,0);assert.equal(row.submitted_at,'2026-10-12T17:00:00Z')
})

test('provider log-normalized line breaks do not create a false content mismatch when HTML is identical',async()=>{
 const row=edition(),{config}=fixture(row,{get:async()=>({data:draft(row,{text:newsletterMessage(row.items,settings.mailing_address).text.replace(/[\r\n]/g,'')})})})
 assert.equal((await dispatchEdition(config,{...row},settings,{now:first})).submitted,true)
})
