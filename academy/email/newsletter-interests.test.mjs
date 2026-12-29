import {newsletterMessage} from './newsletter-message.mjs'
import test from 'node:test'
import assert from 'node:assert/strict'
import {INTEREST_TOPICS,subscriberInterests,routeItems,itemInterest} from './newsletter-interests.mjs'
import {syncSubscriber} from './newsletter.mjs'
import {dispatchReadyEditions} from './newsletter-delivery.mjs'

test('existing single interests and multiple selected interests retain their exact scope',()=>{
  assert.deepEqual(subscriberInterests({interest_area:'Videos'}),['Videos'])
  assert.deepEqual(subscriberInterests({interest_area:'Phase One',interests:['Videos','Books & Resources','Videos']}),['Videos','Books & Resources'])
  assert.deepEqual(subscriberInterests({interest_area:'unknown'}),[])
})
const items=[{id:'v',kind:'video'},{id:'b',kind:'book'},{id:'r',kind:'resource'},{id:'n',kind:'note'},{id:'e',kind:'note',category:'Phase One'}].map(x=>({...x,title:x.id,url:'https://aiconfidenceacademy.org/'}))
test('mixed published material routes to exactly one appropriate category',()=>{
  assert.deepEqual(routeItems(items,'Videos').map(x=>x.id),['v'])
  assert.deepEqual(routeItems(items,'Books & Resources').map(x=>x.id),['b','r'])
  assert.deepEqual(routeItems(items,'ACA updates').map(x=>x.id),['n'])
  assert.deepEqual(routeItems(items,'Phase One').map(x=>x.id),['e'])
  assert.throws(()=>itemInterest({kind:'unknown'}))
  assert.throws(()=>itemInterest({kind:'video',category:'unknown'}))
})
test('first synchronization enables only chosen topics; subsequent runs preserve native topic opt-outs',async()=>{
  const row={email:'test@example.org',status:'active',consent_at:'2026-10-09',interests:['Videos','Phase One'],activated_interests:[]}
  const changes=[]
  const db={from(name){
    assert.equal(name,'aca_update_subscriptions')
    return {update(value){return {eq:async()=>{Object.assign(row,value);return {data:{}}}}}}
  }}
  const resend={contacts:{
    get:async()=>({data:{id:'contact'}}),
    topics:{list:async()=>({data:{data:[{id:INTEREST_TOPICS.Videos,subscription:'opt_out'}]}}),update:async({topics})=>{changes.push(...topics);return {data:{}}}},
    segments:{add:async()=>({data:{}})},
  }}
  const config={testMode:true,db,resend}
  await syncSubscriber(config,row,'now')
  assert.deepEqual(changes.filter(x=>x.subscription==='opt_in').map(x=>x.id).sort(),[INTEREST_TOPICS.Videos,INTEREST_TOPICS['Phase One']].sort())
  assert.equal(row.routing_synced,true)
  changes.length=0
  await syncSubscriber(config,row,'later')
  assert.ok(!changes.some(x=>x.id===INTEREST_TOPICS.Videos),'must not resubscribe a native opt-out')
})

function returnedDraft(id,payload){
 return {id,name:payload.name,segment_id:payload.segmentId,topic_id:payload.topicId,subject:payload.subject,text:payload.text,html:payload.html,from:payload.from,status:'draft',sent_at:null,scheduled_at:null}
}
function dbForRouting(){
 const tables={aca_update_subscriptions:[{email:'test@example.org',status:'active',synced_at:'now',routing_synced:true,consent_at:'now',interests:Object.keys(INTEREST_TOPICS)}],aca_newsletter_editions:[{week:'2026-10-05',status:'draft',items}],aca_newsletter_interest_editions:[]}
 return {tables,from(name){let filters=[],action='select',value,ignore=false;const q={
  select(){return q},eq(k,v){filters.push(r=>r[k]===v);return q},neq(k,v){filters.push(r=>r[k]!==v);return q},not(k,_op,v){filters.push(r=>r[k]!=v);return q},is(k,v){filters.push(r=>r[k]==v);return q},contains(k,v){filters.push(r=>v.every(x=>r[k]?.includes(x)));return q},lt(k,v){filters.push(r=>r[k]<v);return q},order(){return q},limit(n){q.max=n;return q},
  or(){filters.push(r=>!r.synced_at||r.sync_error||r.routing_synced===false);return q},
  update(v){action='update';value=v;return q},upsert(v,opts){action='upsert';value=v;ignore=opts.ignoreDuplicates;return q},maybeSingle(){return q.then(r=>({...r,data:r.data[0]||null}))},
  then(resolve,reject){let matches=tables[name].filter(r=>filters.every(f=>f(r))).slice(0,q.max ?? Infinity);if(action==='update')matches.forEach(r=>Object.assign(r,value));if(action==='upsert'){const old=tables[name].find(r=>r.week===value.week);if(!old)tables[name].push({status:'draft',dispatch_state:'pending',attempt_count:0,updated_at:'2026-10-05T00:00:00Z',...value});else if(!ignore)Object.assign(old,value)}return Promise.resolve({data:matches}).then(resolve,reject)}
 };return q}}
}
test('each category has an independent durable broadcast, matching content, and no repeat sends',async()=>{
 const db=dbForRouting(),broadcasts=[],sent=[]
 const config={db,testMode:true,resend:{broadcasts:{create:async(payload)=>{const id=String(broadcasts.length);broadcasts.push(payload);return {data:{id}}},get:async id=>({data:returnedDraft(id,broadcasts[Number(id)])}),send:async(id)=>{sent.push(id);return {data:{id}}}}}}
 const settings={delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only',topic_id:'original',newsletter_from:'ACA <updates@example.org>'}
 const result=await dispatchReadyEditions(config,settings,'2026-10-12')
 assert.equal(Object.keys(result.categories).length,4);assert.equal(sent.length,4)
 for(const [category,id] of Object.entries(INTEREST_TOPICS)){
  const message=broadcasts.find(x=>x.topicId===id);assert.equal(message.segmentId,'aca-only');assert.equal(message.from,settings.newsletter_from)
  const expected=routeItems(items,category).map(x=>x.title)
  for(const item of items) assert.equal(message.text.includes(`\n${item.title}\n`),expected.includes(item.title))
 }
 await dispatchReadyEditions(config,settings,'2026-10-12');assert.equal(sent.length,4)
 assert.equal(db.tables.aca_newsletter_editions[0].status,'sent')
})

test('retired parent and its recorded draft are skipped while a later edition remains eligible',async()=>{
 const db=dbForRouting()
 const parent=db.tables.aca_newsletter_editions[0]
 Object.assign(parent,{status:'retired',dispatch_state:'retired',submitted_at:null})
 const child={week:parent.week+':Books & Resources',parent_week:parent.week,category:'Books & Resources',items:routeItems(items,'Books & Resources'),status:'retired',dispatch_state:'retired',submitted_at:null,broadcast_id:'retained-draft'}
 db.tables.aca_newsletter_interest_editions.push(child)
 const before=structuredClone({parent,child})
 const touched=[];let payload;const config={db,testMode:true,resend:{broadcasts:{create:async p=>{payload=p;touched.push('create');return {data:{id:'new-draft'}}},get:async id=>{touched.push(id);return {data:returnedDraft(id,payload)}},send:async id=>{touched.push('send:'+id);return {data:{id}}}}}}
 const settings={delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only'}
 assert.deepEqual(await dispatchReadyEditions(config,settings,'2026-10-12'),{held:'no_new_edition'})
 assert.deepEqual(touched,[])
 db.tables.aca_newsletter_editions.push({week:'2026-10-12',status:'draft',items:[items[1]]})
 const result=await dispatchReadyEditions(config,settings,'2026-10-19')
 assert.equal(result.categories['Books & Resources'].submitted,true)
 assert.deepEqual(touched,['create','new-draft','send:new-draft'])
 assert.deepEqual({parent,child},before)
 assert.equal(db.tables.aca_newsletter_editions[1].status,'sent')
})
test('a retired child without a retired parent is held for review and never sent',async()=>{
 const db=dbForRouting(),parent=db.tables.aca_newsletter_editions[0]
 parent.items=[items[1]]
 db.tables.aca_newsletter_interest_editions.push({week:parent.week+':Books & Resources',parent_week:parent.week,category:'Books & Resources',items:[items[1]],status:'retired',dispatch_state:'retired',broadcast_id:'retained-draft'})
 const config={db,testMode:true,resend:{broadcasts:{create:()=>assert.fail('no create'),get:()=>assert.fail('no fetch'),send:()=>assert.fail('no send')}}}
 const result=await dispatchReadyEditions(config,{delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only'},'2026-10-12')
 assert.equal(result.categories['Books & Resources'].held,'needs_review');assert.ok(result.categories['Books & Resources'].newsletter_incident)
 assert.equal(parent.status,'draft')
})

test('only subscribed categories send; an empty category closes without falsely recording a send',async()=>{
 const db=dbForRouting();db.tables.aca_update_subscriptions[0].interests=['Videos'];const payloads=[],sent=[]
 const config={db,testMode:true,resend:{broadcasts:{
  create:async p=>{payloads.push(p);return {data:{id:String(payloads.length-1)}}},
  get:async id=>({data:returnedDraft(id,payloads[Number(id)])}),
  send:async id=>{sent.push(id);return {data:{id}}},
 }}}
 const settings={delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only'}
 const result=await dispatchReadyEditions(config,settings,'2026-10-12')
 assert.equal(result.categories.Videos.submitted,true);assert.equal(result.categories['Books & Resources'].skipped,true)
 assert.equal(sent.length,1);assert.equal(payloads.length,1)
 assert.equal(db.tables.aca_newsletter_editions[0].status,'completed')
 const skip=db.tables.aca_newsletter_interest_editions.find(x=>x.category==='Books & Resources')
 assert.equal(skip.submitted_at,null);assert.equal(skip.status,'skipped');assert.equal(skip.broadcast_id,undefined)
 assert.deepEqual(await dispatchReadyEditions(config,settings,'2026-10-12'),{held:'no_new_edition'})
})
test('no globally eligible subscribers closes the week without provider calls',async()=>{
 const db=dbForRouting();db.tables.aca_update_subscriptions[0].status='unsubscribed'
 const config={db,testMode:true,resend:{broadcasts:{create:()=>assert.fail('no audience')}}}
 const result=await dispatchReadyEditions(config,{delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only'},'2026-10-12')
 assert.equal(Object.values(result.categories).every(x=>x.skipped),true)
 assert.equal(db.tables.aca_newsletter_editions[0].status,'skipped')
 assert.equal(db.tables.aca_newsletter_editions[0].submitted_at,null)
})
test('quarantined older review does not prevent newer eligible edition delivery',async()=>{
 const db=dbForRouting(),old=db.tables.aca_newsletter_editions[0];old.items=[items[1]]
 old.dispatch_state='needs_review'
 db.tables.aca_newsletter_interest_editions.push({week:old.week+':Books & Resources',parent_week:old.week,category:'Books & Resources',items:old.items,status:'approved',dispatch_state:'needs_review',last_error:'Invalid sender'})
 db.tables.aca_newsletter_editions.push({week:'2026-10-12',status:'draft',dispatch_state:'pending',items:[items[1]]})
 let payload;const config={db,testMode:true,resend:{broadcasts:{create:async p=>{payload=p;return {data:{id:'new'}}},get:async id=>({data:returnedDraft(id,payload)}),send:async id=>({data:{id}})}}}
 const result=await dispatchReadyEditions(config,{delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only'},'2026-10-19')
 assert.equal(result.categories['Books & Resources'].submitted,true);assert.equal(result.open_reviews[0].held,'needs_review')
 assert.ok(result.open_reviews[0].newsletter_incident.includes(old.week));assert.equal(old.dispatch_state,'needs_review')
 assert.equal(db.tables.aca_newsletter_editions[1].status,'sent')
})

test('late confirmed acceptance automatically clears a quarantined week without a new send',async()=>{
 const db=dbForRouting(),old=db.tables.aca_newsletter_editions[0];old.items=[items[1]];old.dispatch_state='needs_review'
 const child={week:old.week+':Books & Resources',parent_week:old.week,category:'Books & Resources',items:old.items,status:'approved',dispatch_state:'needs_review',last_error:'Delivery response uncertain',broadcast_id:'late',attempt_count:3,updated_at:'2026-10-12T18:00:00Z'}
 db.tables.aca_newsletter_interest_editions.push(child)
 const config={db,testMode:true,emailFrom:'ACA <updates@example.org>',resend:{broadcasts:{get:async()=>{
   const message=newsletterMessage(child.items,'TEST ADDRESS')
   return {data:{id:'late',name:'ACA weekly learning '+child.week,segment_id:'aca-only',topic_id:INTEREST_TOPICS['Books & Resources'],from:config.emailFrom,...message,status:'sent',sent_at:'2026-10-12T18:00:10Z',scheduled_at:null}}
 },send:()=>assert.fail('already accepted'),create:()=>assert.fail('already accepted')}}}
 assert.deepEqual(await dispatchReadyEditions(config,{delivery_enabled:true,mailing_address:'TEST ADDRESS',segment_id:'aca-only'},'2026-10-19'),{held:'no_new_edition'})
 assert.equal(child.status,'sent');assert.equal(old.status,'sent')
})
