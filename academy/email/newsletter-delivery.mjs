import {INTEREST_TOPICS,routeItems} from './newsletter-interests.mjs'
import {newsletterMessage} from './newsletter-message.mjs'
const checked = result => {if(result.error) throw result.error;return result.data}
const pause = config => config.testMode ? Promise.resolve() : new Promise(resolve=>setTimeout(resolve,600))
const MAX_ATTEMPTS=3
const MINUTE=60000
const acceptedStatuses=new Set(['sent','queued','scheduled','sending'])
const noAudience=error=>error?.statusCode===422 && error.name==='validation_error' &&
  /^The audience you are sending has no contacts\./i.test(error.message || '')
const rejectedTransient=error=>error?.statusCode===429 &&
  ['rate_limit_exceeded','daily_quota_exceeded','application_error'].includes(error.name)
const retryableRead=error=>!Number.isInteger(error?.statusCode) || error.statusCode===429 || error.statusCode>=500
const nameFor=edition=>'ACA weekly learning '+edition.week
const safeError=(stage,error)=>stage+' ('+(Number.isInteger(error?.statusCode)?'HTTP '+error.statusCode:'response uncertain')+')'
const reviewResult=(edition,reason)=>({held:'needs_review',newsletter_incident:edition.week+':'+reason})

// Every mutation is an optimistic, durable claim. A losing worker must never send.
export async function dispatchEdition(config, edition, settings, {eligible=true,now=new Date()}={}) {
  if(edition.status==='retired' || edition.dispatch_state==='retired') return {retired:true}
  if(edition.status==='skipped') return {skipped:true,reason:edition.skip_reason}
  if(edition.status==='sent' || edition.dispatch_state==='submitted') return {submitted:true,broadcastId:edition.broadcast_id}
  if(!settings.delivery_enabled) return {held:'delivery_not_enabled'}
  if(!settings.mailing_address?.trim()) return {held:'mailing_address_required'}
  if(!settings.topic_id || !settings.segment_id) return {held:'recipient_group_required'}
  if(!edition.items?.length) return {held:'empty_edition'}
  const table=()=>config.db.from(config.newsletterTable || 'aca_newsletter_editions')
  let row={...edition}
  const attempts=()=>row.attempt_count ?? 0
  const stamp=()=>now.toISOString()
  const after=minutes=>new Date(now.getTime()+minutes*MINUTE).toISOString()
  const transition=async values=>{
    let q=table().update({...values,updated_at:stamp()}).eq('week',row.week).eq('dispatch_state',row.dispatch_state)
    // These fields are non-null on the deployed schema; missing values are only legacy fixtures.
    if(row.attempt_count!=null) q=q.eq('attempt_count',row.attempt_count)
    if(row.updated_at!=null) q=q.eq('updated_at',row.updated_at)
    const changed=checked(await q.select('*').maybeSingle())
    if(!changed) return false
    row={...row,...changed}
    return true
  }
  const defer=async(reason,{state=row.dispatch_state,count=attempts(),minutes=30}={})=>{
    if(count>=MAX_ATTEMPTS) return review(reason)
    return await transition({dispatch_state:state,attempt_count:count,next_retry_at:after(minutes),last_error:reason})?
      {held:'retry_scheduled',reason}: {held:'already_claimed'}
  }
  const review=async reason=>{
    if(row.dispatch_state==='needs_review') return reviewResult(row,row.last_error || reason)
    return await transition({dispatch_state:'needs_review',next_retry_at:null,last_error:reason})?
      reviewResult(row,reason):{held:'already_claimed'}
  }
  const skip=async reason=>await transition({status:'skipped',dispatch_state:'skipped',skip_reason:reason,submitted_at:null,next_retry_at:null,last_error:null})?
    {skipped:true,reason}:{held:'already_claimed'}
  const complete=async broadcast=>await transition({dispatch_state:'submitted',status:'sent',submitted_at:broadcast?.sent_at || stamp(),next_retry_at:null,last_error:null})?
    {submitted:true,broadcastId:row.broadcast_id}:{held:'already_claimed'}
  const message=newsletterMessage(row.items,settings.mailing_address)
  const sender=settings.newsletter_from || config.emailFrom
  const sameDraft=b=>b?.id===row.broadcast_id && b.name===nameFor(row) &&
    (b.segment_id || b.audience_id)===settings.segment_id && b.topic_id===settings.topic_id &&
    b.subject===message.subject && typeof b.text==='string' && b.text.replace(/[\r\n]/g,'').trim()===message.text.replace(/[\r\n]/g,'').trim() &&
    b.html===message.html && (!sender || b.from===sender)
  const unsent=b=>b.status==='draft' && b.sent_at===null && b.scheduled_at===null
  const call=async fn=>{try{return checked(await fn())}finally{await pause(config)}}
  if(row.next_retry_at && Date.parse(row.next_retry_at)>now.getTime()) return {held:'retry_scheduled'}
  // No category audience is a normal, terminal outcome, not an attempt or provider error.
  if(!eligible && row.dispatch_state==='pending' && !row.broadcast_id) return skip('no_opted_in_category_recipients')

  if(!row.broadcast_id) {
    if(row.dispatch_state==='needs_review') return reviewResult(row,row.last_error || 'Unconfirmed broadcast creation')
    if(row.dispatch_state==='creating') {
      // Never recreate an uncertain draft. Discover the original by stable name, then validate its identity.
      // A 60-second worker can no longer be active after this 15-minute minimum lease.
      if(Date.parse(row.updated_at)>now.getTime()-15*MINUTE) return {held:'retry_scheduled'}
      let found=[]
      try {
        let cursor
        for(let page=0;page<3;page++){
          const result=await call(()=>config.resend.broadcasts.list({limit:100,...(cursor?{after:cursor}:{})}))
          if(!Array.isArray(result?.data)) throw Error('Missing broadcast list')
          found.push(...result.data.filter(b=>b.name===nameFor(row)))
          if(!result.has_more) break
          if(page===2) return review('Broadcast lookup exceeded its safe search limit')
          cursor=result.data.at(-1)?.id
          if(!cursor) throw Error('Missing pagination cursor')
        }
      } catch(error) {
        return retryableRead(error)?defer(safeError('Broadcast lookup failed',error),{count:attempts()+1}):review(safeError('Broadcast lookup rejected',error))
      }
      if(found.length>1) return review('Multiple broadcasts match the edition; no automatic send')
      if(found.length===0) return defer('Unconfirmed broadcast creation; checking again',{count:attempts()+1})
      // Record the provider ID only after verifying its contents and routing.
      let b
      try {b=await call(()=>config.resend.broadcasts.get(found[0].id))}catch(error){return defer(safeError('Broadcast verification failed',error),{count:attempts()+1})}
      const next={...row,broadcast_id:found[0].id}
      const previous=row;row=next
      const matches=sameDraft(b);row=previous
      if(!matches) return review('Recovered broadcast does not match the intended content or audience')
      if(!await transition({broadcast_id:found[0].id,dispatch_state:'ready',attempt_count:0,next_retry_at:null,last_error:null})) return {held:'already_claimed'}
    } else if(row.dispatch_state==='pending') {
      if(attempts()>=MAX_ATTEMPTS) return review('Broadcast creation attempts exhausted')
      if(!await transition({dispatch_state:'creating',status:'approved',attempt_count:attempts()+1,next_retry_at:after(15)})) return {held:'already_claimed'}
      let created
      try {
        created=await call(()=>config.resend.broadcasts.create({...message,name:nameFor(row),from:sender,segmentId:settings.segment_id,topicId:settings.topic_id,send:false}))
        if(!created?.id) throw Error('Provider did not return a broadcast identifier')
      } catch(error) {
        if(rejectedTransient(error)) return defer(safeError('Broadcast creation temporarily rejected',error),{state:'pending',minutes:60})
        if(Number.isInteger(error?.statusCode) && error.statusCode>=400 && error.statusCode<500) return review(safeError('Broadcast creation rejected',error))
        return defer('Unconfirmed broadcast creation; checking existing drafts')
      }
      if(!await transition({broadcast_id:created.id,dispatch_state:'ready',attempt_count:0,next_retry_at:null,last_error:null})) return {held:'already_claimed'}
    } else return review('Missing broadcast identifier for the dispatch state')
  }
  if(row.dispatch_state==='sending' && Date.parse(row.updated_at)>now.getTime()-15*MINUTE) return {held:'retry_scheduled'}
  let broadcast
  try {broadcast=await call(()=>config.resend.broadcasts.get(row.broadcast_id))}
  catch(error) {
    if(row.dispatch_state==='needs_review') return reviewResult(row,row.last_error || 'Provider verification required')
    return retryableRead(error)?defer(safeError('Broadcast status lookup failed',error),{count:attempts()+1}):review(safeError('Broadcast status lookup rejected',error))
  }
  if(!broadcast?.id) return row.dispatch_state==='needs_review'?reviewResult(row,row.last_error || 'Provider verification required'):
    defer('Broadcast status response incomplete',{count:attempts()+1})
  if(!sameDraft(broadcast)) return review('Recorded broadcast does not match the intended content or audience')
  if(acceptedStatuses.has(broadcast.status)) return complete(broadcast)
  if(!unsent(broadcast)) return review('Provider status does not confirm an unsent draft')
  if(row.dispatch_state==='needs_review') return reviewResult(row,row.last_error || 'Review required before retry')
  const recovering=row.dispatch_state==='sending'
  if(recovering) {
    if(attempts()>=MAX_ATTEMPTS) return review('Delivery reconciliation attempts exhausted')
    // A draft alone is not sufficient proof after a lost response. Check sent-recipient
    // evidence using the provider's read-only endpoint, then recheck status after claiming.
    try {
      const recipients=await call(()=>config.resend.get('/broadcasts/'+encodeURIComponent(row.broadcast_id)+'/recipients?type=sent&limit=1'))
      if(!Array.isArray(recipients?.data) || recipients.data.length || recipients.has_more!==false) return review('Cannot establish zero prior sent recipients')
    } catch(error) {return retryableRead(error)?defer(safeError('Recipient verification failed',error),{count:attempts()+1}):review(safeError('Recipient verification rejected',error))}
  } else if(row.dispatch_state!=='ready') return review('Unexpected dispatch state for recorded draft')
  if(!eligible) return skip('no_opted_in_category_recipients')
  if(attempts()>=MAX_ATTEMPTS) return review('Delivery attempts exhausted')
  if(!await transition({dispatch_state:'sending',attempt_count:attempts()+1,next_retry_at:after(15)})) return {held:'already_claimed'}
  if(recovering) {
    let fresh
    try {fresh=await call(()=>config.resend.broadcasts.get(row.broadcast_id))}
    catch(error){return defer(safeError('Final broadcast status verification failed',error))}
    if(!sameDraft(fresh)) return review('Broadcast content or routing changed during recovery')
    if(acceptedStatuses.has(fresh.status)) return complete(fresh)
    if(!unsent(fresh)) return review('Broadcast status changed during recovery')
  }
  let sent
  try {
    sent=await call(()=>config.resend.broadcasts.send(row.broadcast_id))
    if(sent?.id!==row.broadcast_id) throw Error('Provider did not confirm the same broadcast')
  } catch(error) {
    if(noAudience(error)) return skip('provider_confirmed_no_eligible_recipients')
    if(rejectedTransient(error)) return defer(safeError('Delivery temporarily rejected',error),{state:'ready',minutes:60})
    if(Number.isInteger(error?.statusCode) && error.statusCode>=400 && error.statusCode<500) return review(safeError('Broadcast delivery rejected',error))
    return defer('Delivery response uncertain; verifying recorded broadcast before retry')
  }
  return complete()
}

async function hasCategoryAudience(config,category) {
  const base=()=>config.db.from('aca_update_subscriptions').select('email').eq('status','active').not('consent_at','is',null)
  const selected=checked(await base().contains('interests',[category]).limit(1))
  if(selected.length) return true
  const legacy=checked(await base().is('interests',null).eq('interest_area',category).limit(1))
  return legacy.length>0
}

export async function dispatchReadyEditions(config,settings,currentWeek,now=new Date()) {
  if(!settings.delivery_enabled) return {held:'delivery_not_enabled'}
  if(!settings.mailing_address?.trim()) return {held:'mailing_address_required'}
  const pending=checked(await config.db.from('aca_update_subscriptions').select('email').or('synced_at.is.null,sync_error.not.is.null,routing_synced.eq.false').limit(1))
  if(pending.length) return {held:'subscriber_preferences_pending'}
  const parents=()=>config.db.from(config.newsletterTable || 'aca_newsletter_editions').select('*').lt('week',currentWeek)
    .neq('status','sent').neq('status','retired').neq('status','completed').neq('status','skipped')
  // Quarantined issues cannot starve the next edition. Keep their incidents visible
  // while processing the next normal week. Each incident has a stable alert key.
  const parked=checked(await parents().eq('dispatch_state','needs_review').order('week',{ascending:true}).limit(20))
  const openReviews=[]
  let readOnlyBudget=1
  for(const old of parked) {
    const children=checked(await config.db.from('aca_newsletter_interest_editions').select('*').eq('parent_week',old.week))
    const results=[]
    for(const child of children) {
      let result
      if(child.status==='sent') result={submitted:true}
      else if(child.status==='skipped') result={skipped:true}
      else if(child.dispatch_state==='needs_review') {
        // After escalation, a late provider acceptance can still be recorded
        // automatically. Only one read-only reconciliation per maintenance run;
        // permanent request rejections stay for authorized correction.
        if(readOnlyBudget && child.broadcast_id && /uncertain|reconciliation|status lookup|status response|recipient verification/i.test(child.last_error || '') && INTEREST_TOPICS[child.category]) {
          readOnlyBudget--
          result=await dispatchEdition({...config,newsletterTable:'aca_newsletter_interest_editions'},child,
            {...settings,topic_id:INTEREST_TOPICS[child.category]},{eligible:false,now})
        } else result=reviewResult(child,child.last_error || 'Review required before retry')
      } else if(child.dispatch_state==='retired') result=reviewResult(child,'Retired category has a non-retired parent')
      else result=reviewResult(child,'Quarantined category requires state review')
      results.push(result)
      if(result.held==='needs_review') openReviews.push(result)
    }
    // Record a late provider-confirmed recovery only when every category is settled.
    if(results.length && results.every(x=>x.submitted || x.skipped)) {
      const allSent=results.every(x=>x.submitted),allSkipped=results.every(x=>x.skipped)
      const status=allSent?'sent':allSkipped?'skipped':'completed'
      checked(await config.db.from('aca_newsletter_editions').update({status,dispatch_state:allSent?'submitted':status,
        submitted_at:allSent?now.toISOString():null,...(allSkipped?{skip_reason:'all_categories_had_no_eligible_recipients'}:{}),updated_at:now.toISOString()
      }).eq('week',old.week).eq('dispatch_state','needs_review'))
    }
  }
  const editions=checked(await parents().neq('dispatch_state','needs_review').order('week',{ascending:true}).limit(1))
  if(!editions.length) return {held:'no_new_edition',...(openReviews.length?{open_reviews:openReviews}:{})}
  const parent=editions[0],outcomes={}
  for(const [category,topicId] of Object.entries(INTEREST_TOPICS)) {
    const items=routeItems(parent.items,category)
    if(!items.length) continue
    const week=parent.week+':'+category
    let child=checked(await config.db.from('aca_newsletter_interest_editions').select('*').eq('week',week).maybeSingle())
    if(!child) {
      checked(await config.db.from('aca_newsletter_interest_editions').upsert({week,parent_week:parent.week,category,items},{onConflict:'week',ignoreDuplicates:true}))
      child=checked(await config.db.from('aca_newsletter_interest_editions').select('*').eq('week',week).maybeSingle())
    }
    if(child.status==='retired' || child.dispatch_state==='retired') {outcomes[category]=reviewResult(child,'Retired category has a non-retired parent');continue}
    if(child.status==='sent') {outcomes[category]={submitted:true};continue}
    if(child.status==='skipped') {outcomes[category]={skipped:true,reason:child.skip_reason};continue}
    const eligible=await hasCategoryAudience(config,category)
    outcomes[category]=await dispatchEdition({...config,newsletterTable:'aca_newsletter_interest_editions'},child,{...settings,topic_id:topicId},{eligible,now})
  }
  if(Object.keys(outcomes).length && Object.values(outcomes).every(x=>x.submitted || x.skipped)) {
    const allSent=Object.values(outcomes).every(x=>x.submitted)
    const allSkipped=Object.values(outcomes).every(x=>x.skipped)
    const status=allSent?'sent':allSkipped?'skipped':'completed'
    const data=allSent?{status,dispatch_state:'submitted',submitted_at:now.toISOString()}:
      {status,dispatch_state:status,submitted_at:null,...(allSkipped?{skip_reason:'all_categories_had_no_eligible_recipients'}:{})}
    checked(await config.db.from('aca_newsletter_editions').update({...data,updated_at:now.toISOString()}).eq('week',parent.week).eq('status',parent.status))
  }
  else if(Object.keys(outcomes).length && Object.values(outcomes).every(x=>x.submitted || x.skipped || x.held==='needs_review')) {
    checked(await config.db.from('aca_newsletter_editions').update({dispatch_state:'needs_review',updated_at:now.toISOString()}).eq('week',parent.week).eq('status',parent.status))
  }
  return {categories:outcomes,...(openReviews.length?{open_reviews:openReviews}:{})}
}
