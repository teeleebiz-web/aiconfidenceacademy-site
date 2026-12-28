import { test } from 'node:test'
import assert from 'node:assert/strict'
import { isolatedPreviewErrors } from './preview-isolation.mjs'

const ref='abcdefghijklmnopqrstuvwxyz'.slice(0,20)
const productionRef='ymmkodlifpxutynpjnxm'
const url='https://'+ref+'.supabase.co'
const good = {
  VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'aca-agent/bookstore-customer-access-20261225',
  ACA_ISOLATED_PREVIEW:'true',ACA_PREVIEW_SUPABASE_REF:ref,
  SUPABASE_URL:url,VITE_SUPABASE_URL:url,SUPABASE_SERVICE_ROLE_KEY:'sb_secret_fixture',VITE_SUPABASE_PUBLISHABLE_KEY:'sb_publishable_fixture',
  VITE_ACA_BACKEND_ORIGIN:'',ACA_PUBLIC_SITE:'true',ACA_PRIVATE_PHASE_TWO_MEDIA:'true',
}
const jwt=(r,role)=>'fixture.'+Buffer.from(JSON.stringify({ref:r,role})).toString('base64url')+'.fixture'
test('production and existing non-ACA-agent preview paths are unchanged',()=>{
  assert.deepEqual(isolatedPreviewErrors({VERCEL_ENV:'production'}),[])
  assert.deepEqual(isolatedPreviewErrors({VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:'repair/old-preview'}),[])
})
test('protected candidate refuses inherited production backend and missing branch-specific configuration',()=>{
  const errors=isolatedPreviewErrors({VERCEL_ENV:'preview',VERCEL_GIT_COMMIT_REF:good.VERCEL_GIT_COMMIT_REF,SUPABASE_URL:'https://'+productionRef+'.supabase.co'})
  assert.ok(errors.some(s=>s.includes('ACA_ISOLATED_PREVIEW')))
  assert.ok(errors.some(s=>s.includes('SUPABASE_URL')))
  const bad=isolatedPreviewErrors({...good,ACA_PREVIEW_SUPABASE_REF:productionRef,SUPABASE_URL:'https://'+productionRef+'.supabase.co',VITE_SUPABASE_URL:'https://'+productionRef+'.supabase.co'})
  assert.ok(bad.some(s=>s.includes('non-production')))
})
test('server and browser must share explicit isolated project and preview origin',()=>{
  assert.deepEqual(isolatedPreviewErrors(good),[])
  assert.deepEqual(isolatedPreviewErrors({...good,VITE_ACA_BACKEND_ORIGIN:'https://fixture.vercel.app',VERCEL_URL:'fixture.vercel.app'}),[])
  assert.ok(isolatedPreviewErrors({...good,VITE_SUPABASE_URL:'https://'+productionRef+'.supabase.co'}).some(s=>s.startsWith('VITE_SUPABASE_URL')))
  assert.ok(isolatedPreviewErrors({...good,VITE_ACA_BACKEND_ORIGIN:'https://checkout.aiconfidenceacademy.org'}).some(s=>s.startsWith('VITE_ACA_BACKEND_ORIGIN')))
  const {VITE_ACA_BACKEND_ORIGIN: omitted,...rest}=good
  assert.ok(isolatedPreviewErrors(rest).some(s=>s.startsWith('VITE_ACA_BACKEND_ORIGIN')))
})
test('JWT branch and roles are checked without revealing keys',()=>{
  assert.deepEqual(isolatedPreviewErrors({...good,SUPABASE_SERVICE_ROLE_KEY:jwt(ref,'service_role'),VITE_SUPABASE_PUBLISHABLE_KEY:jwt(ref,'anon')}),[])
  const wrong=jwt(productionRef,'service_role')
  const errors=isolatedPreviewErrors({...good,SUPABASE_SERVICE_ROLE_KEY:wrong})
  assert.ok(errors.some(s=>s.startsWith('SUPABASE_SERVICE_ROLE_KEY')))
  assert.ok(!errors.join(' ').includes(wrong))
  assert.ok(isolatedPreviewErrors({...good,VITE_SUPABASE_PUBLISHABLE_KEY:jwt(ref,'service_role')}).some(s=>s.startsWith('VITE_SUPABASE_PUBLISHABLE_KEY')))
})
test('protected output and disabled live services are mandatory',()=>{
  assert.deepEqual(isolatedPreviewErrors({...good,STRIPE_SECRET_KEY:'sk_test_fixture'}),[])
  const errors=isolatedPreviewErrors({...good,STRIPE_SECRET_KEY:'sk_live_fixture',RESEND_API_KEY:'fixture-secret',OPENAI_API_KEY:'fixture-secret',CRON_SECRET:'fixture-secret',ACA_PUBLIC_SITE:'false',ACA_BOOKSTORE_SALES_ENABLED:'true'})
  for (const name of ['Stripe sandbox','RESEND_API_KEY','OPENAI_API_KEY','CRON_SECRET','ACA_PUBLIC_SITE','ACA_BOOKSTORE_SALES_ENABLED']) assert.ok(errors.some(s=>s.includes(name)),name)
  assert.ok(!errors.join(' ').includes('fixture-secret'))
  assert.ok(isolatedPreviewErrors({...good,VERCEL_ENV:'production'}).some(s=>s.includes('never Production')))
})
