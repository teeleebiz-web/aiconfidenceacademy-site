import test from 'node:test'
import assert from 'node:assert/strict'
import {refundBookCharge,requireDeliveryWorker,dispatchBookEmails,bookAccessRecovery} from './delivery.mjs'
import {handleBookstore} from './http.mjs'
const id='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'
const charge={livemode:false,refunded:true,amount:100,amount_refunded:100,currency:'usd',payment_intent:{id:'pi_fixture',livemode:false,metadata:{aca_book_order:id}}}
function config(overrides={}){
 const calls=[],order={id,amount:100,currency:'usd',livemode:false,stripe_payment_intent_id:'pi_fixture'}
 const db={from(){const q={select(){return q},eq(k,v){calls.push([k,v]);return q},maybeSingle:async()=>({data:order})};return q},rpc:async(name,args)=>{calls.push([name,args]);return {data:true}}}
 return {calls,db,livemode:false,stripe:{charges:{retrieve:async()=>({...charge,...overrides})}}}
}
test('full same-environment verified refund revokes the matching order',async()=>{
 const c=config();assert.deepEqual(await refundBookCharge(c,'ch_fixture'),{revoked:true})
 assert.deepEqual(c.calls.at(-1),['aca_refund_book_order',{p_order_id:id,p_intent:'pi_fixture',p_amount:100,p_currency:'usd',p_livemode:false}])
})
test('partial, wrong-environment and unconfirmed refunds cannot revoke access',async()=>{
 for(const override of [{amount_refunded:50},{livemode:true},{refunded:false}]){
  const c=config(override);assert.deepEqual(await refundBookCharge(c,'ch_fixture'),{revoked:false});assert.equal(c.calls.length,0)
 }
})
test('amount mismatch rejects refund',async()=>{await assert.rejects(refundBookCharge(config({amount:200,amount_refunded:200}),'ch_fixture'),{status:400})})
test('email dispatch requires separate enablement, worker auth and live environment',async()=>{
 for(const c of [{},{cronSecret:'secret',deliveryEnabled:true,resend:{},livemode:false}]){
   assert.throws(()=>requireDeliveryWorker(c,'Bearer wrong'),{status:401})
   await assert.rejects(dispatchBookEmails(c),{status:503})
 }
 assert.throws(()=>requireDeliveryWorker({cronSecret:'secret',deliveryEnabled:false},'Bearer secret'),{status:503})
})
test('scheduled GET and existing POST delivery requests use the same protected worker',async()=>{
 const calls=[]
 const c={cronSecret:'fixture-only',deliveryEnabled:true,livemode:true,resend:{},db:{rpc:async(name,args)=>{calls.push([name,args]);return {data:null}}}}
 async function invoke(method,authorization,overrides={}){
  let status,body,headers
  const res={writeHead(s,h){status=s;headers=h},end(value){body=JSON.parse(value)}}
  await handleBookstore({method,headers:{authorization}},res,{...c,...overrides},'delivery-worker')
  assert.equal(headers['Cache-Control'],'no-store')
  return {status,body}
 }
 for(const method of ['GET','POST']){
  assert.equal((await invoke(method,'Bearer wrong')).status,401)
  assert.equal((await invoke(method,'Bearer fixture-only',{deliveryEnabled:false})).status,503)
  assert.equal((await invoke(method,'Bearer fixture-only',{livemode:false})).status,503)
  assert.equal(calls.length,method==='GET'?0:1)
  assert.deepEqual(await invoke(method,'Bearer fixture-only'),{status:200,body:{sent:0,failed:0}})
 }
 assert.deepEqual(calls,[['aca_claim_book_email',{p_livemode:true}],['aca_claim_book_email',{p_livemode:true}]])
 assert.equal((await invoke('DELETE','Bearer fixture-only')).status,404)
 assert.equal(calls.length,2)
})
test('dispatch uses idempotency key and records provider result without exposing signed files',async()=>{
 const calls=[],item={id,leaseId:'lease',orderId:'order',recipient:'fixture@example.invalid'}
 let claim=0
 const c={deliveryEnabled:true,livemode:true,resend:{emails:{send:async(message,options)=>{calls.push([message,options]);return {data:{id:'provider'}}}}},db:{
   rpc:async(name,args)=>{calls.push([name,args]);return {data:name==='aca_claim_book_email'?(claim++===0?item:null):true}},
   from(){const q={select(){return q},eq(){return q},maybeSingle:async()=>({data:{status:'paid',livemode:true,buyer_email:item.recipient}})};return q}
 }}
 assert.deepEqual(await dispatchBookEmails(c),{sent:1,failed:0})
 assert.equal(calls[1][1].idempotencyKey,'aca-book-delivery-'+id)
 assert.match(calls[1][0].text,/view=bookstore/)
 assert.deepEqual(calls[2],['aca_finish_book_email',{p_id:id,p_lease:'lease',p_provider_id:'provider'}])
})
test('owner lookup only invokes exact email and environment RPC',async()=>{
 const c=config();await assert.rejects(bookAccessRecovery(c,'not-email'),{status:400})
 await bookAccessRecovery(c,'Reader@example.invalid')
 assert.deepEqual(c.calls.at(-1),['aca_lookup_book_access',{p_email:'Reader@example.invalid',p_livemode:false}])
})
