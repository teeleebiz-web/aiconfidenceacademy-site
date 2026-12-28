import { pathToFileURL } from 'node:url'

// Public/legacy previews and production remain unchanged. The protected ACA
// development branch must never accidentally inherit the production database.
const productionRef = 'ymmkodlifpxutynpjnxm'
const canonicalUrl = ref => 'https://' + ref + '.supabase.co'
const value = (env, name) => typeof env[name] === 'string' ? env[name].trim() : ''
const present = (env, name) => value(env, name).length > 0
function checkJwtRef(key, ref, role, errors, name) {
  if (!key.includes('.')) return // New opaque Supabase keys are verified by the isolated endpoint.
  try {
    const parts = key.split('.')
    if (parts.length !== 3) throw Error('not a JWT')
    const data = JSON.parse(Buffer.from(parts[1], 'base64url').toString('utf8'))
    if (data.ref !== ref || data.role !== role) errors.push(name + ' is not a ' + role + ' key for the isolated branch')
  } catch { errors.push(name + ' is not a valid branch key') }
}

export function isolatedPreviewErrors(env = process.env) {
  const protectedPreview = env.VERCEL_ENV === 'preview' &&
    value(env, 'VERCEL_GIT_COMMIT_REF').startsWith('aca-agent/')
  const requested = env.ACA_ISOLATED_PREVIEW === 'true'
  if (!protectedPreview && !requested) return []
  const errors = []
  if (env.VERCEL_ENV !== 'preview') errors.push('isolated acceptance must target Vercel Preview, never Production')
  if (!requested) errors.push('ACA_ISOLATED_PREVIEW=true is required for this protected branch')
  const ref = value(env, 'ACA_PREVIEW_SUPABASE_REF')
  const refValid = /^[a-z0-9]{20}$/.test(ref) && ref !== productionRef
  if (!refValid) errors.push('an explicit non-production ACA_PREVIEW_SUPABASE_REF is required')
  for (const name of ['SUPABASE_URL', 'VITE_SUPABASE_URL']) {
    if (!refValid || value(env, name).replace(/\/$/, '') !== canonicalUrl(ref)) errors.push(name + ' must point to the isolated branch')
  }
  for (const [name, role] of [['SUPABASE_SERVICE_ROLE_KEY','service_role'], ['VITE_SUPABASE_PUBLISHABLE_KEY','anon']]) {
    if (!present(env, name)) errors.push(name + ' must be set explicitly for the isolated branch')
    else if (refValid) checkJwtRef(value(env, name), ref, role, errors, name)
  }
  // Empty is deliberately allowed: API paths begin with '/' and use this
  // preview's own origin. Otherwise only the actual Vercel preview URL is safe.
  const origin = env.VITE_ACA_BACKEND_ORIGIN
  const previewOrigins = ['VERCEL_URL','VERCEL_BRANCH_URL']
    .map(name => value(env, name)).filter(host => /^[a-z0-9.-]+\.vercel\.app$/i.test(host))
    .map(host => 'https://' + host)
  if (origin !== '' && (typeof origin !== 'string' || !previewOrigins.includes(origin))) {
    errors.push('VITE_ACA_BACKEND_ORIGIN must explicitly use the same preview origin')
  }
  if (env.ACA_PUBLIC_SITE !== 'true' || env.ACA_PRIVATE_PHASE_TWO_MEDIA !== 'true') {
    errors.push('ACA_PUBLIC_SITE=true and ACA_PRIVATE_PHASE_TWO_MEDIA=true are required')
  }
  const stripe = value(env, 'STRIPE_SECRET_KEY')
  if (stripe && !/^(sk|rk)_test_/.test(stripe)) errors.push('only Stripe sandbox credentials are allowed')
  for (const name of ['RESEND_API_KEY','ACA_NEWSLETTER_RESEND_KEY','OPENAI_API_KEY','CRON_SECRET']) {
    if (present(env, name)) errors.push(name + ' must not be inherited into the isolated preview')
  }
  for (const name of ['ACA_BOOKSTORE_SALES_ENABLED','ACA_BOOKSTORE_DELIVERY_ENABLED','ACA_ASSISTANT_ENABLED']) {
    if (value(env, name).toLowerCase() === 'true') errors.push(name + ' must remain disabled in isolated acceptance')
  }
  return errors
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const errors = isolatedPreviewErrors()
  if (errors.length) {
    console.error('ACA ISOLATED PREVIEW BLOCKED\n' + errors.map(message => '- ' + message).join('\n'))
    process.exitCode = 1
  } else {
    console.log('ACA preview isolation preflight passed or is not applicable')
  }
}
