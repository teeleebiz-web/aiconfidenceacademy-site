import { BookstoreError } from './service.mjs'
import { formatAcademyEmailFrom } from '../academy/email/sender.mjs'
import { timingSafeEqual } from 'node:crypto'

function checked(result){
  if(result.error)throw new BookstoreError(503,'Bookstore delivery is temporarily unavailable.')
  return result.data
}
const uuid=/^[0-9a-f-]{36}$/i
export async function refundBookCharge(config,chargeId){
  const charge=await config.stripe.charges.retrieve(chargeId,{expand:['payment_intent']})
  if(charge.livemode!==config.livemode||!charge.refunded||charge.amount_refunded!==charge.amount||!charge.payment_intent)return {revoked:false}
  const intent=typeof charge.payment_intent==='string'?await config.stripe.paymentIntents.retrieve(charge.payment_intent):charge.payment_intent
  if(intent.livemode!==config.livemode)return {revoked:false}
  const metadataId=intent.metadata?.aca_book_order
  if(metadataId&&!uuid.test(metadataId))throw new BookstoreError(400,'Invalid bookstore order reference.')
  const query=config.db.from('aca_book_orders').select('id,amount,currency,livemode,stripe_payment_intent_id')
  const order=checked(await (metadataId?query.eq('id',metadataId):query.eq('stripe_payment_intent_id',intent.id)).eq('livemode',config.livemode).maybeSingle())
  if(!order)return {revoked:false}
  if(order.amount!==charge.amount||order.currency!==charge.currency||order.livemode!==config.livemode||
    (order.stripe_payment_intent_id&&order.stripe_payment_intent_id!==intent.id))throw new BookstoreError(400,'Refund does not match the bookstore order.')
  const revoked=checked(await config.db.rpc('aca_refund_book_order',{p_order_id:order.id,p_intent:intent.id,p_amount:charge.amount,p_currency:charge.currency,p_livemode:config.livemode}))
  return {revoked}
}
export function requireDeliveryWorker(config,authorization){
  const a=Buffer.from(authorization||''),b=Buffer.from('Bearer '+(config.cronSecret||''))
  if(!config.cronSecret||a.length!==b.length||!timingSafeEqual(a,b))throw new BookstoreError(401,'Unauthorized delivery worker.')
  if(!config.deliveryEnabled||!config.resend||!config.livemode)throw new BookstoreError(503,'Bookstore email delivery is not enabled.')
}
export async function dispatchBookEmails(config,{limit=10}={}){
  if(!config.deliveryEnabled||!config.resend||!config.livemode)throw new BookstoreError(503,'Bookstore email delivery is not enabled.')
  let sent=0,failed=0
  for(let i=0;i<limit;i++){
    const item=checked(await config.db.rpc('aca_claim_book_email',{p_livemode:config.livemode}))
    if(!item)break
    let provider=null
    try{
      // Check payment again just before handing the message to the provider.
      const order=checked(await config.db.from('aca_book_orders').select('status,livemode,buyer_email').eq('id',item.orderId).maybeSingle())
      if(order?.status==='paid'&&order.livemode===true&&order.buyer_email===item.recipient){
        const response=await config.resend.emails.send({from:formatAcademyEmailFrom(config.emailFrom),to:[item.recipient],subject:'Your ACA book is ready',text:'Your book is available in your ACA account. Sign in to My Books using the email associated with your purchase:\nhttps://aiconfidenceacademy.org/learn/?view=bookstore\n\nAI Confidence Academy'}, {idempotencyKey:'aca-book-delivery-'+item.id})
        if(!response.error)provider=response.data?.id||null
      }
    }catch{/* The lease and stable idempotency key make retries safe. */}
    checked(await config.db.rpc('aca_finish_book_email',{p_id:item.id,p_lease:item.leaseId,p_provider_id:provider}))
    if(provider)sent++;else failed++
  }
  return {sent,failed}
}
// Owner can diagnose a particular customer's purchases and fulfillment state without exposing files or granting access.
export async function bookAccessRecovery(config,email){
  if(typeof email!=='string'||email.length>254||!/^\S+@\S+\.\S+$/.test(email))throw new BookstoreError(400,'Enter the exact account email.')
  const orders=checked(await config.db.rpc('aca_lookup_book_access',{p_email:email.trim(),p_livemode:config.livemode}))
  return {orders}
}
