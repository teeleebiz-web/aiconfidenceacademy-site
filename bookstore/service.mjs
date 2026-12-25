import { randomUUID, randomBytes } from 'node:crypto'

export class BookstoreError extends Error {
  constructor(status, message) { super(message); this.status = status }
}
const result = value => {
  if (value.error) throw new BookstoreError(503, 'The bookstore is temporarily unavailable.')
  return value.data
}

export async function bookUser(db, authorization) {
  const token = /^Bearer (\S+)$/i.exec(authorization || '')?.[1]
  if (!token) throw new BookstoreError(401, 'Sign in to access your purchases.')
  const { data, error } = await db.auth.getUser(token)
  if (error || !data?.user?.email_confirmed_at || data.user.is_anonymous) {
    throw new BookstoreError(401, 'Sign in with your verified email address.')
  }
  return data.user
}

export async function createBookCheckout(config, user, editionId) {
  if (!config.salesEnabled || !config.stripe || !config.webhookSecret) {
    throw new BookstoreError(503, 'Book purchases are not available yet.')
  }
  if (!/^[0-9a-f-]{36}$/i.test(editionId || '')) throw new BookstoreError(400, 'Select a book edition.')
  const edition = result(await config.db.from('aca_book_editions').select('*').eq('id', editionId).eq('status', 'published').maybeSingle())
  const priceId = config.livemode ? edition?.stripe_live_price_id : edition?.stripe_test_price_id
  if (!edition || !priceId || !edition.amount) throw new BookstoreError(409, 'This edition is not available for purchase.')
  const files = result(await config.db.from('aca_book_files').select('id').eq('edition_id', edition.id).limit(1))
  if (!files.length) throw new BookstoreError(409, 'This edition is not ready for delivery.')
  const price = await config.stripe.prices.retrieve(priceId)
  if (!price.active || price.type !== 'one_time' || price.unit_amount !== edition.amount || price.currency !== edition.currency || price.livemode !== config.livemode) {
    throw new BookstoreError(409, 'This edition is not available for purchase.')
  }
  const order = { id: randomUUID(), user_id: user.id, buyer_email: user.email,
    edition_id: edition.id, amount: edition.amount, currency: edition.currency,
    price_id: priceId, livemode: config.livemode }
  result(await config.db.from('aca_book_orders').insert(order))
  const session = await config.stripe.checkout.sessions.create({
    mode: 'payment', customer_email: user.email, client_reference_id: order.id,
    line_items: [{ price: priceId, quantity: 1 }],
    metadata: { aca_book_order: order.id },
    payment_intent_data: { metadata: { aca_book_order: order.id } },
    integration_identifier: 'aca_bookstore_' + randomBytes(8).toString('hex').replace(/[0-9]/g, 'a').slice(0,8),
    success_url: config.websiteUrl + '/learn/?view=bookstore&purchase=received',
    cancel_url: config.websiteUrl + '/library/',
  }, { idempotencyKey: 'aca-book-' + order.id })
  result(await config.db.from('aca_book_orders').update({ stripe_session_id: session.id }).eq('id', order.id))
  return { url: session.url }
}

export async function fulfillBookSession(config, sessionId) {
  const session = await config.stripe.checkout.sessions.retrieve(sessionId, { expand: ['line_items'] })
  if (session.mode !== 'payment' || session.payment_status !== 'paid' || session.livemode !== config.livemode) return { fulfilled: false }
  const orderId = session.metadata?.aca_book_order
  if (!orderId) return { fulfilled: false }
  const order = result(await config.db.from('aca_book_orders').select('*').eq('id', orderId).maybeSingle())
  const items = session.line_items?.data || []
  if (!order || session.client_reference_id !== order.id || session.line_items?.has_more || items.length !== 1 || items[0].quantity !== 1 || items[0].price?.id !== order.price_id) {
    throw new BookstoreError(400, 'Payment does not match a book order.')
  }
  const intent = typeof session.payment_intent === 'string' ? session.payment_intent : session.payment_intent?.id
  const fulfilled = result(await config.db.rpc('aca_fulfill_book_order', {
    p_order_id: order.id, p_session_id: session.id, p_payment_intent_id: intent,
    p_amount: session.amount_total, p_currency: session.currency, p_livemode: session.livemode,
  }))
  return { fulfilled }
}

async function requireEditionAccess(config, user, editionId) {
  const access = result(await config.db.from('aca_book_access').select('order_id').eq('user_id', user.id)
    .eq('edition_id', editionId).eq('livemode', config.livemode).eq('status', 'active').maybeSingle())
  if (!access) throw new BookstoreError(403, 'Purchase this edition to access its files.')
  const order = result(await config.db.from('aca_book_orders').select('status').eq('id', access.order_id)
    .eq('user_id', user.id).eq('edition_id', editionId).eq('livemode', config.livemode).maybeSingle())
  if (order?.status !== 'paid') throw new BookstoreError(403, 'Download unavailable.')
}

async function entitledFile(config, user, fileId) {
  if (!/^[0-9a-f-]{36}$/i.test(fileId || '')) throw new BookstoreError(404, 'Download unavailable.')
  const file = result(await config.db.from('aca_book_files').select('*').eq('id', fileId).maybeSingle())
  if (!file) throw new BookstoreError(404, 'Download unavailable.')
  await requireEditionAccess(config, user, file.edition_id)
  return file
}

export async function bookDownload(config, user, fileId) {
  const file = await entitledFile(config, user, fileId)
  const signed = result(await config.db.storage.from('aca-bookstore-files').createSignedUrl(file.object_path, 300, { download: true }))
  return { url: signed.signedUrl, expiresIn: 300 }
}

// The authenticated library exposes only entitled edition metadata and safe file IDs.
// Private object paths, customer emails, Stripe identifiers and signed URLs never appear in this list.
export async function bookLibrary(config, user, after = null) {
  if (after !== null && !/^[0-9a-f-]{36}$/i.test(after)) throw new BookstoreError(400, 'Invalid library cursor.')
  let query = config.db.from('aca_book_access').select(
    'edition_id,order:aca_book_orders!aca_book_access_order_id_fkey!inner(user_id,edition_id,livemode,status),edition:aca_book_editions!aca_book_access_edition_id_fkey!inner(id,format,version,title:aca_book_titles(id,slug,title,author),files:aca_book_files(id,display_name,mime_type,size_bytes,position))'
  ).eq('user_id', user.id).eq('livemode', config.livemode).eq('status', 'active')
    .eq('order.user_id', user.id).eq('order.livemode', config.livemode).eq('order.status', 'paid')
    .order('edition_id', { ascending: true }).limit(51)
  if (after !== null) query = query.gt('edition_id', after)
  const rows = result(await query)
  const page = rows.slice(0, 50)
  const editions = page.filter(row => row.order?.user_id === user.id &&
    row.order?.livemode === config.livemode && row.order?.status === 'paid' &&
    row.order?.edition_id === row.edition_id && row.edition?.id === row.edition_id && row.edition?.title)
    .map(({ edition: e }) => ({
      id: e.id, format: e.format, version: e.version, title: {
        id: e.title.id, slug: e.title.slug, name: e.title.title, author: e.title.author,
      },
      files: (e.files || []).map(f => ({
        id: f.id, name: f.display_name, mimeType: f.mime_type, sizeBytes: f.size_bytes, position: f.position,
        playable: e.format === 'audiobook' && f.mime_type === 'audio/mpeg',
      })).sort((a, b) => a.position - b.position || a.id.localeCompare(b.id)),
    }))
  return { editions, nextCursor: rows.length > 50 ? page.at(-1).edition_id : null }
}

async function entitledAudio(config, user, fileId) {
  const file = await entitledFile(config, user, fileId)
  const edition = result(await config.db.from('aca_book_editions').select('id,format').eq('id', file.edition_id).maybeSingle())
  if (edition?.format !== 'audiobook' || file.mime_type !== 'audio/mpeg') {
    throw new BookstoreError(409, 'This file is not an audiobook chapter.')
  }
  return file
}

export async function bookPlayback(config, user, fileId) {
  const file = await entitledAudio(config, user, fileId)
  const signed = result(await config.db.storage.from('aca-bookstore-files').createSignedUrl(file.object_path, 300))
  if (!signed?.signedUrl) throw new BookstoreError(503, 'Playback is temporarily unavailable.')
  return { url: signed.signedUrl, expiresIn: 300, fileId: file.id, editionId: file.edition_id }
}

const progressView = p => p ? {
  fileId: p.file_id, positionSeconds: p.position_seconds, revision: p.revision, updatedAt: p.updated_at,
} : null

export async function bookProgress(config, user, editionId) {
  if (!/^[0-9a-f-]{36}$/i.test(editionId || '')) throw new BookstoreError(400, 'Select an audiobook.')
  await requireEditionAccess(config, user, editionId)
  const edition = result(await config.db.from('aca_book_editions').select('format').eq('id', editionId).maybeSingle())
  if (edition?.format !== 'audiobook') throw new BookstoreError(409, 'This edition is not an audiobook.')
  const progress = result(await config.db.from('aca_book_progress').select('file_id,position_seconds,revision,updated_at')
    .eq('user_id', user.id).eq('edition_id', editionId).eq('livemode', config.livemode).maybeSingle())
  return { progress: progressView(progress) }
}

export async function saveBookProgress(config, user, input) {
  const { fileId, positionSeconds, expectedRevision } = input || {}
  if (!Number.isInteger(positionSeconds) || positionSeconds < 0 || positionSeconds > 604800 ||
      !Number.isInteger(expectedRevision) || expectedRevision < 0 || expectedRevision >= 2147483647) {
    throw new BookstoreError(400, 'Invalid listening position or revision.')
  }
  const file = await entitledAudio(config, user, fileId)
  const saved = result(await config.db.rpc('aca_save_book_progress', {
    p_user_id: user.id, p_edition_id: file.edition_id, p_livemode: config.livemode,
    p_file_id: file.id, p_position_seconds: positionSeconds, p_expected_revision: expectedRevision,
  }))
  if (saved?.status === 'conflict') throw new BookstoreError(409, 'Listening position has changed on another device. Refresh and try again.')
  if (saved?.status === 'denied') throw new BookstoreError(403, 'Audiobook access is unavailable.')
  if (saved?.status !== 'saved' || !saved.progress) throw new BookstoreError(503, 'Listening position could not be saved.')
  return { progress: progressView(saved.progress) }
}

