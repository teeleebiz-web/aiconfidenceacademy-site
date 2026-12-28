import { bookUser, createBookCheckout, fulfillBookSession, bookDownload, bookLibrary, bookPlayback, bookProgress, saveBookProgress, BookstoreError } from './service.mjs'
import { refundBookCharge, requireDeliveryWorker, dispatchBookEmails, bookAccessRecovery } from './delivery.mjs'
import { requireBookOwner, draftCatalog, prepareDraftUpload, registerDraftUpload } from './drafts.mjs'

async function body(req) {
  const chunks = []; let size = 0
  for await (const chunk of req) {
    size += Buffer.byteLength(chunk)
    if (size > 262144) throw new BookstoreError(413, 'Request too large.')
    chunks.push(Buffer.from(chunk))
  }
  return Buffer.concat(chunks)
}
async function jsonBody(req) {
  // Vercel may supply an already parsed request body. Preserve the raw stream
  // reader above for Stripe signature verification.
  const raw = req.body === undefined ? await body(req)
    : Buffer.isBuffer(req.body) || typeof req.body === 'string' ? req.body
    : JSON.stringify(req.body)
  if (Buffer.byteLength(raw) > 262144) throw new BookstoreError(413, 'Request too large.')
  try {
    const parsed = JSON.parse(raw.toString())
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error()
    return parsed
  } catch { throw new BookstoreError(400, 'Invalid request.') }
}
const json = (res, status, data) => {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' })
  res.end(JSON.stringify(data))
}
export async function handleBookstore(req, res, config, route) {
  try {
    const origin=req.headers.origin
    if (origin && !['https://aiconfidenceacademy.org','https://www.aiconfidenceacademy.org','https://checkout.aiconfidenceacademy.org'].includes(origin)) {
      throw new BookstoreError(403, 'This website cannot access the bookstore.')
    }
    if (origin) {
      res.setHeader('Access-Control-Allow-Origin',origin)
      res.setHeader('Vary','Origin')
      res.setHeader('Access-Control-Allow-Headers','Authorization, Content-Type')
      res.setHeader('Access-Control-Allow-Methods','GET, POST, OPTIONS')
    }
    if (req.method==='OPTIONS') { res.writeHead(204);res.end();return }
    if (!config.db) throw new BookstoreError(503, 'Bookstore configuration is incomplete.')
    if (route === 'status' && req.method === 'GET') {
      const probe=await config.db.from('aca_book_editions').select('id').limit(1)
      if (probe.error) throw new BookstoreError(503, 'Bookstore database is temporarily unavailable.')
      json(res, 200, { store: 'ACA Bookstore', salesEnabled: Boolean(config.salesEnabled && config.stripe && config.webhookSecret), status: 'preparing_editions' }); return
    }
    // The hosting scheduler sends GET; preserve the existing protected POST
    // worker for controlled dispatch. Both methods require the same secret,
    // explicit delivery enablement and live environment before touching data.
    if (route === 'delivery-worker' && ['GET','POST'].includes(req.method)) {
      requireDeliveryWorker(config,req.headers.authorization)
      json(res,200,await dispatchBookEmails(config));return
    }
    if (route === 'webhook' && req.method === 'POST') {
      if (!config.stripe || !config.webhookSecret) throw new BookstoreError(503, 'Book payment processing is not enabled.')
      let event
      try { event = config.stripe.webhooks.constructEvent(await body(req), req.headers['stripe-signature'], config.webhookSecret) }
      catch { throw new BookstoreError(400, 'Invalid payment event.') }
      if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
        await fulfillBookSession(config, event.data.object.id)
      } else if(event.type==='charge.refunded') {
        await refundBookCharge(config,event.data.object.id)
      }
      json(res, 200, { received: true }); return
    }
    const ownerRoutes = ['draft-catalog','draft-upload','draft-register','access-recovery']
    if (!['checkout', 'download', 'purchases', 'library', 'playback', 'progress', ...ownerRoutes].includes(route)) throw new BookstoreError(404, 'Bookstore endpoint not found.')
    const readOnly = ['purchases','library','draft-catalog'].includes(route)
    if (route === 'progress' ? !['GET', 'POST'].includes(req.method)
      : ((readOnly && req.method !== 'GET') || (!readOnly && req.method !== 'POST'))) throw new BookstoreError(405, 'Method not allowed.')
    const user = await bookUser(config.db, req.headers.authorization)
    if (ownerRoutes.includes(route)) {
      await requireBookOwner(config, req.headers.authorization)
      if (route === 'draft-catalog') { json(res, 200, await draftCatalog(config)); return }
    }
    if (route === 'library') {
      const after = new URL(req.url || '/', 'https://checkout.aiconfidenceacademy.org').searchParams.get('after')
      json(res, 200, await bookLibrary(config, user, after)); return
    }
    if (route === 'progress' && req.method === 'GET') {
      const editionId = new URL(req.url || '/', 'https://checkout.aiconfidenceacademy.org').searchParams.get('editionId')
      json(res, 200, await bookProgress(config, user, editionId)); return
    }
    if (route === 'purchases') {
      const records = await config.db.from('aca_book_orders').select('id,edition_id,status,amount,currency,created_at').eq('user_id', user.id).eq('livemode', config.livemode).order('created_at', { ascending: false }).limit(100)
      if (records.error) throw new BookstoreError(503, 'Purchase history is temporarily unavailable.')
      json(res, 200, { purchases: records.data }); return
    }
    const input = await jsonBody(req)
    const data = route === 'checkout' ? await createBookCheckout(config,user,input?.editionId)
      : route === 'playback' ? await bookPlayback(config,user,input?.fileId)
      : route === 'progress' ? await saveBookProgress(config,user,input)
      : route === 'access-recovery' ? await bookAccessRecovery(config,input?.email)
      : route === 'draft-upload' ? await prepareDraftUpload(config,input)
      : route === 'draft-register' ? await registerDraftUpload(config,input)
      : await bookDownload(config,user,input?.fileId)
    json(res, 200, data)
  } catch(error) {
    json(res, error instanceof BookstoreError ? error.status : 503, { error: error instanceof BookstoreError ? error.message : 'The bookstore is temporarily unavailable.' })
  }
}

