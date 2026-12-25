import test from 'node:test'
import assert from 'node:assert/strict'
import { Readable } from 'node:stream'
import { bookUser, bookDownload, bookLibrary, bookPlayback, bookProgress, saveBookProgress, createBookCheckout, fulfillBookSession } from './service.mjs'
import { handleBookstore } from './http.mjs'
import { prepareDraftUpload, registerDraftUpload } from './drafts.mjs'

const editionId='aaaaaaaa-aaaa-4aaa-aaaa-aaaaaaaaaaaa'
const fileId='bbbbbbbb-bbbb-4bbb-bbbb-bbbbbbbbbbbb'
const user={id:'buyer-a',email:'buyer@example.test',email_confirmed_at:'2026-10-04'}
function dbFake(rows={}) {
  const calls=[]
  return { calls,
    auth:{getUser:async()=>({data:{user}})},
    from(table) {
      const filters={};let write
      const q={select(){return q},eq(k,v){filters[k]=v;return q},gt(k,v){filters[k+':gt']=v;return q},limit(){return q},order(){return q},
        insert(v){write=v;return q},update(v){write=v;return q},
        maybeSingle(){calls.push({table,filters,write});return Promise.resolve({data:rows[table]??null})},
        then(resolve,reject){calls.push({table,filters,write});return Promise.resolve({data:rows[table]??[]}).then(resolve,reject)}}
      return q
    },
    storage:{from(bucket){return {createSignedUrl:async(path,seconds,options)=>{calls.push({bucket,path,seconds,options});return {data:{signedUrl:'https://storage.example.test/signed'}}}}}},
    rpc:async(name,args)=>{calls.push({name,args});return {data:true}},
  }
}
test('requires server verified account and rejects anonymous users',async()=>{
  const db=dbFake();await assert.rejects(bookUser(db,''),{status:401})
  db.auth.getUser=async()=>({data:{user:{...user,is_anonymous:true}}})
  await assert.rejects(bookUser(db,'Bearer token'),{status:401})
  db.auth.getUser=async()=>({error:new Error('expired')})
  await assert.rejects(bookUser(db,'Bearer token'),{status:401})
})
test('closed sales never call Stripe',async()=>{
  await assert.rejects(createBookCheckout({salesEnabled:false},user,editionId),{status:503})
})
test('draft or unpriced editions cannot open checkout',async()=>{
  const db=dbFake();await assert.rejects(createBookCheckout({db,salesEnabled:true,stripe:{},webhookSecret:'configured',livemode:false},user,editionId),{status:409})
})
test('an edition with no delivery file cannot open checkout',async()=>{
  const db=dbFake({aca_book_editions:{id:editionId,stripe_test_price_id:'price',amount:900}})
  await assert.rejects(createBookCheckout({db,salesEnabled:true,stripe:{},webhookSecret:'configured',livemode:false},user,editionId),{status:409})
})
test('a Stripe price mismatch cannot charge the buyer',async()=>{
  const db=dbFake({aca_book_editions:{id:editionId,stripe_test_price_id:'price',amount:900,currency:'usd'},aca_book_files:[{id:fileId}]})
  const stripe={prices:{retrieve:async()=>({active:true,type:'one_time',unit_amount:1000,currency:'usd',livemode:false})}}
  await assert.rejects(createBookCheckout({db,stripe,salesEnabled:true,webhookSecret:'configured',livemode:false},user,editionId),{status:409})
  assert.equal(db.calls.some(c=>c.table==='aca_book_orders'),false)
})
test('approved checkout uses only the server price and binds the verified buyer',async()=>{
  const db=dbFake({aca_book_editions:{id:editionId,stripe_test_price_id:'price',amount:900,currency:'usd'},aca_book_files:[{id:fileId}]})
  let parameters
  const stripe={prices:{retrieve:async()=>({active:true,type:'one_time',unit_amount:900,currency:'usd',livemode:false})},checkout:{sessions:{create:async p=>{parameters=p;return {id:'session',url:'https://checkout.stripe.com/test'}}}}}
  await createBookCheckout({db,stripe,salesEnabled:true,webhookSecret:'configured',livemode:false,websiteUrl:'https://aiconfidenceacademy.org'},user,editionId)
  const order=db.calls.find(c=>c.table==='aca_book_orders' && c.write?.buyer_email).write
  assert.equal(order.user_id,user.id);assert.equal(order.amount,900)
  assert.deepEqual(parameters.line_items,[{price:'price',quantity:1}]);assert.equal(parameters.client_reference_id,order.id)
  assert.equal(parameters.customer_email,user.email);assert.equal(parameters.mode,'payment')
  assert.equal('payment_method_types' in parameters,false)
})
test('downloads enforce buyer ownership and live versus sandbox access',async()=>{
  const db=dbFake({aca_book_files:{id:fileId,edition_id:editionId,object_path:'book/chapter.mp3'}})
  await assert.rejects(bookDownload({db,livemode:true},{...user,id:'buyer-b'},fileId),{status:403})
  const access=db.calls.find(c=>c.table==='aca_book_access')
  assert.equal(access.filters.user_id,'buyer-b');assert.equal(access.filters.livemode,true)
  assert.equal(db.calls.some(c=>c.bucket),false)
})
test('revoked or unpaid orders do not receive signed downloads',async()=>{
  const db=dbFake({aca_book_files:{id:fileId,edition_id:editionId,object_path:'book.pdf'},aca_book_access:{order_id:'order'},aca_book_orders:{status:'refunded'}})
  await assert.rejects(bookDownload({db,livemode:true},user,fileId),{status:403})
  assert.equal(db.calls.some(c=>c.bucket),false)
})
test('paid purchaser receives a five minute private download',async()=>{
  const db=dbFake({aca_book_files:{id:fileId,edition_id:editionId,object_path:'book.pdf'},aca_book_access:{order_id:'order'},aca_book_orders:{status:'paid'}})
  const download=await bookDownload({db,livemode:true},user,fileId)
  assert.equal(download.expiresIn,300)
  assert.deepEqual(db.calls.find(c=>c.bucket),{bucket:'aca-bookstore-files',path:'book.pdf',seconds:300,options:{download:true}})
})
test('unpaid or wrong environment sessions never grant access',async()=>{
  for(const session of [{mode:'payment',payment_status:'unpaid',livemode:false},{mode:'payment',payment_status:'paid',livemode:true}]){
    const db=dbFake();const config={db,livemode:false,stripe:{checkout:{sessions:{retrieve:async()=>session}}}}
    assert.deepEqual(await fulfillBookSession(config,'session'),{fulfilled:false});assert.equal(db.calls.length,0)
  }
})
test('mismatched purchased edition is rejected before the atomic grant',async()=>{
  const db=dbFake({aca_book_orders:{id:'order',price_id:'correct'}})
  const session={id:'session',mode:'payment',payment_status:'paid',livemode:false,client_reference_id:'order',metadata:{aca_book_order:'order'},line_items:{data:[{quantity:1,price:{id:'wrong'}}]}}
  await assert.rejects(fulfillBookSession({db,livemode:false,stripe:{checkout:{sessions:{retrieve:async()=>session}}}},'session'),{status:400})
  assert.equal(db.calls.some(c=>c.name),false)
})
test('valid payment reaches transactional fulfillment with verified totals',async()=>{
  const db=dbFake({aca_book_orders:{id:'order',price_id:'correct'}})
  const session={id:'session',mode:'payment',payment_status:'paid',livemode:false,client_reference_id:'order',metadata:{aca_book_order:'order'},line_items:{data:[{quantity:1,price:{id:'correct'}}]},payment_intent:'intent',amount_total:900,currency:'usd'}
  assert.deepEqual(await fulfillBookSession({db,livemode:false,stripe:{checkout:{sessions:{retrieve:async()=>session}}}},'session'),{fulfilled:true})
  assert.deepEqual(db.calls.find(c=>c.name).args,{p_order_id:'order',p_session_id:'session',p_payment_intent_id:'intent',p_amount:900,p_currency:'usd',p_livemode:false})
  assert.ok(db.calls.every(c=>!c.table || c.table.startsWith('aca_book_')))
})
test('HTTP denies invalid signatures and keeps internal errors private',async()=>{
  const req=Readable.from(['{}']);req.method='POST';req.headers={'stripe-signature':'wrong'}
  let status,body;const res={writeHead(s){status=s},end(b){body=JSON.parse(b)}}
  await handleBookstore(req,res,{db:dbFake(),webhookSecret:'configured',stripe:{webhooks:{constructEvent(){throw Error('secret')}}}},'webhook')
  assert.equal(status,400);assert.equal(body.error,'Invalid payment event.')
})
test('only the ACA website can make browser requests to the backend',async()=>{
  let status;const headers={};const res={setHeader(k,v){headers[k]=v},writeHead(s){status=s},end(){}}
  await handleBookstore({method:'OPTIONS',headers:{origin:'https://aiconfidenceacademy.org'}},res,{},'download')
  assert.equal(status,204);assert.equal(headers['Access-Control-Allow-Origin'],'https://aiconfidenceacademy.org')
  await handleBookstore({method:'OPTIONS',headers:{origin:'https://another.example'}},res,{},'download')
  assert.equal(status,403)
})
test('status verifies database access and keeps purchases closed',async()=>{
  let status,body;const res={writeHead(s){status=s},end(b){body=JSON.parse(b)}}
  await handleBookstore({method:'GET',headers:{}},res,{db:dbFake()},'status')
  assert.equal(status,200);assert.equal(body.salesEnabled,false)
  const db={from(){return {select(){return this},limit:async()=>({error:new Error('private detail')})}}}
  await handleBookstore({method:'GET',headers:{}},res,{db},'status')
  assert.equal(status,503);assert.equal(body.error,'Bookstore database is temporarily unavailable.')
})

const chapter = {id:fileId,edition_id:editionId,object_path:'private/chapter.mp3',display_name:'Chapter 1',mime_type:'audio/mpeg',size_bytes:1024,position:1}
const purchased = {
  edition_id:editionId,
  order:{user_id:user.id,edition_id:editionId,livemode:false,status:'paid'},
  edition:{id:editionId,format:'audiobook',version:'1',title:{id:'title',slug:'fixture',title:'Fixture',author:'Fixture Author'},
    files:[{...chapter,position:2,id:'cccccccc-cccc-4ccc-accc-cccccccccccc'},chapter]},
}
test('library returns safe, ordered chapter metadata only for verified paid entitlements',async()=>{
  const db=dbFake({aca_book_access:[purchased,
    {...purchased,order:{...purchased.order,user_id:'another'}},
    {...purchased,order:{...purchased.order,livemode:true}},
    {...purchased,order:{...purchased.order,status:'refunded'}},
    {...purchased,order:{...purchased.order,edition_id:'wrong'}}]})
  const result=await bookLibrary({db,livemode:false},user)
  assert.equal(result.editions.length,1)
  assert.deepEqual(result.editions[0].files.map(f=>f.position),[1,2])
  assert.equal(result.editions[0].files[0].playable,true)
  assert.equal(result.nextCursor,null)
  assert.equal(JSON.stringify(result).includes('private/chapter.mp3'),false)
  assert.equal(JSON.stringify(result).includes('user_id'),false)
  const filters=db.calls.find(c=>c.table==='aca_book_access').filters
  assert.deepEqual(filters,{user_id:user.id,livemode:false,status:'active','order.user_id':user.id,'order.livemode':false,'order.status':'paid'})
  assert.equal(db.calls.some(c=>c.bucket),false)
})
test('empty library and malformed cursor are handled safely',async()=>{
  const db=dbFake({aca_book_access:[]})
  assert.deepEqual(await bookLibrary({db,livemode:false},user),{editions:[],nextCursor:null})
  await assert.rejects(bookLibrary({db,livemode:false},user,'not-a-uuid'),{status:400})
  await bookLibrary({db,livemode:false},user,editionId)
  assert.equal(db.calls.at(-1).filters['edition_id:gt'],editionId)
})
test('audio playback uses the same paid grant and emits an inline expiring URL',async()=>{
  const db=dbFake({aca_book_files:chapter,aca_book_access:{order_id:'order'},aca_book_orders:{status:'paid'},aca_book_editions:{id:editionId,format:'audiobook'}})
  const playback=await bookPlayback({db,livemode:false},user,fileId)
  assert.equal(playback.expiresIn,300)
  assert.equal(playback.editionId,editionId)
  assert.deepEqual(db.calls.find(c=>c.bucket),{bucket:'aca-bookstore-files',path:chapter.object_path,seconds:300,options:undefined})
  assert.deepEqual(db.calls.find(c=>c.table==='aca_book_orders').filters,{id:'order',user_id:user.id,edition_id:editionId,livemode:false})
})
test('playback refuses other buyers, revoked access, refunded orders and non-audio files',async()=>{
  for(const [rows,expected] of [
    [{aca_book_files:chapter},403],
    [{aca_book_files:chapter,aca_book_access:{order_id:'order'},aca_book_orders:{status:'refunded'}},403],
    [{aca_book_files:{...chapter,mime_type:'application/pdf'},aca_book_access:{order_id:'order'},aca_book_orders:{status:'paid'},aca_book_editions:{format:'audiobook'}},409],
    [{aca_book_files:chapter,aca_book_access:{order_id:'order'},aca_book_orders:{status:'paid'},aca_book_editions:{format:'ebook'}},409],
  ]){
    const db=dbFake(rows)
    await assert.rejects(bookPlayback({db,livemode:false},user,fileId),{status:expected})
    assert.equal(db.calls.some(c=>c.bucket),false)
  }
})
test('library and playback routes deny anonymous requests and use no-cache responses',async()=>{
  const db=dbFake({aca_book_access:[]})
  let status,body,headers
  const res={writeHead(s,h){status=s;headers=h},end(b){body=JSON.parse(b)}}
  for(const [route,method] of [['library','GET'],['playback','POST']]){
    const req=Readable.from(['{}']);req.method=method;req.headers={}
    await handleBookstore(req,res,{db,livemode:false},route)
    assert.equal(status,401)
  }
  await handleBookstore({method:'GET',headers:{authorization:'Bearer token'},url:'/api/bookstore/library'},res,{db,livemode:false},'library')
  assert.equal(status,200);assert.deepEqual(body,{editions:[],nextCursor:null})
  assert.equal(headers['Cache-Control'],'no-store')
  await handleBookstore({method:'POST',headers:{authorization:'Bearer token'}},res,{db,livemode:false},'library')
  assert.equal(status,405)
})

const audioRows = {aca_book_files:chapter,aca_book_access:{order_id:'order'},aca_book_orders:{status:'paid'},aca_book_editions:{id:editionId,format:'audiobook'}}
test('saved progress is scoped to verified user, edition and environment',async()=>{
  const db=dbFake({...audioRows,aca_book_progress:{file_id:fileId,position_seconds:724,revision:3,updated_at:'2026-12-25T00:00:00Z'}})
  assert.deepEqual(await bookProgress({db,livemode:false},user,editionId),{progress:{fileId,positionSeconds:724,revision:3,updatedAt:'2026-12-25T00:00:00Z'}})
  assert.deepEqual(db.calls.find(c=>c.table==='aca_book_progress').filters,{user_id:user.id,edition_id:editionId,livemode:false})
  const empty=dbFake(audioRows)
  assert.deepEqual(await bookProgress({db:empty,livemode:false},user,editionId),{progress:null})
  const denied=dbFake()
  await assert.rejects(bookProgress({db:denied,livemode:false},user,editionId),{status:403})
  assert.equal(denied.calls.some(c=>c.table==='aca_book_progress'),false)
})
test('bookmark save derives identity from authenticated account and entitled file',async()=>{
  const db=dbFake(audioRows);let called
  db.rpc=async(name,args)=>{called={name,args};return {data:{status:'saved',progress:{file_id:fileId,position_seconds:18,revision:4,updated_at:'now'}}}}
  const result=await saveBookProgress({db,livemode:false},user,{fileId,positionSeconds:18,expectedRevision:3,userId:'other',editionId:'wrong',livemode:true})
  assert.deepEqual(called,{name:'aca_save_book_progress',args:{p_user_id:user.id,p_edition_id:editionId,p_livemode:false,p_file_id:fileId,p_position_seconds:18,p_expected_revision:3}})
  assert.equal(result.progress.positionSeconds,18);assert.equal(result.progress.revision,4)
})
test('invalid, stale, and revoked bookmark writes never silently succeed',async()=>{
  const db=dbFake(audioRows);const config={db,livemode:false}
  for(const positionSeconds of [-1,1.1,Infinity,604801]) await assert.rejects(saveBookProgress(config,user,{fileId,positionSeconds,expectedRevision:0}),{status:400})
  await assert.rejects(saveBookProgress(config,user,{fileId,positionSeconds:20,expectedRevision:-1}),{status:400})
  assert.equal(db.calls.length,0)
  db.rpc=async()=>({data:{status:'conflict'}})
  await assert.rejects(saveBookProgress(config,user,{fileId,positionSeconds:20,expectedRevision:0}),{status:409})
  db.rpc=async()=>({data:{status:'denied'}})
  await assert.rejects(saveBookProgress(config,user,{fileId,positionSeconds:20,expectedRevision:0}),{status:403})
})
test('progress route enforces authorization and handles authenticated reads and saves',async()=>{
  const db=dbFake(audioRows)
  db.rpc=async()=>({data:{status:'saved',progress:{file_id:fileId,position_seconds:20,revision:1,updated_at:'now'}}})
  let status,body
  const res={writeHead(s){status=s},end(b){body=JSON.parse(b)}}
  const config={db,livemode:false}
  await handleBookstore({method:'GET',headers:{},url:'/api/bookstore/progress?editionId='+editionId},res,config,'progress')
  assert.equal(status,401)
  await handleBookstore({method:'GET',headers:{authorization:'Bearer token'},url:'/api/bookstore/progress?editionId='+editionId},res,config,'progress')
  assert.equal(status,200);assert.equal(body.progress,null)
  const req=Readable.from([JSON.stringify({fileId,positionSeconds:20,expectedRevision:0})]);req.method='POST';req.headers={authorization:'Bearer token'}
  await handleBookstore(req,res,config,'progress')
  assert.equal(status,200);assert.equal(body.progress.revision,1)
})

const draftInput={editionId,fileId,name:'Chapter 1',mimeType:'audio/mpeg',sizeBytes:1024,position:1}
test('draft routes require the existing server-verified owner permission',async()=>{
  let status,body
  const res={writeHead(s){status=s},end(b){body=JSON.parse(b)}}
  const db=dbFake({aca_book_titles:[]})
  for(const route of ['draft-catalog','draft-upload','draft-register']){
    const req=Readable.from([JSON.stringify(draftInput)]);req.method=route==='draft-catalog'?'GET':'POST';req.headers={authorization:'Bearer token'}
    await handleBookstore(req,res,{db,reviewerCheck:async()=>false},route)
    assert.equal(status,403)
  }
  assert.equal(db.calls.length,0)
  await handleBookstore({method:'GET',headers:{authorization:'Bearer token'}},res,{db,reviewerCheck:async token=>token==='token'},'draft-catalog')
  assert.equal(status,200);assert.deepEqual(body,{titles:[]})
})
test('draft upload limits the format and size and never changes an edition state',async()=>{
  const db=dbFake({aca_book_editions:{id:editionId,format:'audiobook',status:'draft'}})
  let issued
  db.storage.from= bucket=>({createSignedUploadUrl:async(path,options)=>{issued={bucket,path,options};return {data:{token:'fixture-token'}}}})
  const result=await prepareDraftUpload({db},draftInput)
  assert.equal(result.path,`${editionId}/${result.fileId}.mp3`)
  assert.deepEqual(issued,{bucket:'aca-bookstore-files',path:result.path,options:{upsert:false}})
  assert.equal(result.expiresIn,7200)
  assert.ok(db.calls.every(c=>!c.write))
  await assert.rejects(prepareDraftUpload({db},{...draftInput,sizeBytes:52428801}),{status:400})
  await assert.rejects(prepareDraftUpload({db},{...draftInput,mimeType:'application/pdf'}),{status:400})
  const published=dbFake({aca_book_editions:{id:editionId,format:'audiobook',status:'published'}})
  await assert.rejects(prepareDraftUpload({db:published},draftInput),{status:409})
})
test('draft registration requires server confirmation and ignores arbitrary object paths',async()=>{
  const db=dbFake();let checked
  db.rpc=async(name,args)=>{checked={name,args};return {data:{status:'saved',file:{id:fileId}}}}
  assert.deepEqual(await registerDraftUpload({db},{...draftInput,objectPath:'other/secret.mp3'}),{file:{id:fileId}})
  assert.deepEqual(checked,{name:'aca_register_book_draft_file',args:{p_edition_id:editionId,p_file_id:fileId,p_display_name:'Chapter 1',p_mime_type:'audio/mpeg',p_size_bytes:1024,p_position:1}})
  db.rpc=async()=>({data:{status:'not_ready'}})
  await assert.rejects(registerDraftUpload({db},draftInput),{status:409})
  db.rpc=async()=>({data:{status:'denied'}})
  await assert.rejects(registerDraftUpload({db},draftInput),{status:409})
})
test('API accepts platform-parsed JSON without changing signed webhook handling',async()=>{
  const db=dbFake()
  db.rpc=async()=>({data:{status:'saved',file:{id:fileId}}})
  let status,body
  const res={writeHead(s){status=s},end(b){body=JSON.parse(b)}}
  const config={db,reviewerCheck:async()=>true}
  await handleBookstore({method:'POST',headers:{authorization:'Bearer token'},body:draftInput},res,config,'draft-register')
  assert.equal(status,200);assert.equal(body.file.id,fileId)
  await handleBookstore({method:'POST',headers:{authorization:'Bearer token'},body:[]},res,config,'draft-register')
  assert.equal(status,400)
})

