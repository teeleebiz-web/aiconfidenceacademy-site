import { createHash } from 'node:crypto'
import { sendOperationalEmail } from './operational-email.mjs'

// Mirror the existing daily UTC schedules; these checks never invoke those jobs.
export const monitoredJobs = {
  'installment-maintenance': { hour: 9, label: 'Installment processing' },
  'lesson-releases': { hour: 16, label: 'Release notification delivery' },
  'newsletter-maintenance': { hour: 18, label: 'Newsletter processing' },
  'storage-backups': { hour: 18, minute: 17, stalledMinutes: 45, label: 'Private file backups' },
}
const reasons = {
  job_failed: 'The scheduled task failed.',
  job_warning: 'The scheduled task reported a partial failure or an outcome needing review.',
  run_missing: 'No run was recorded after the scheduled time and its two-hour allowance.',
  run_stalled: 'A recorded run has exceeded its expected completion window.',
  history_failed: 'The task ran, but its activity record could not be saved.',
  credential_expiring: 'The private backup credential expires within three days or has expired. Review the bucket-scoped R2 credential before the next backup.',
  backup_recovered: 'A previously reported backup problem was resolved by a verified backup.',
  verification_test: 'This is a planned backup-alert delivery test. No backup failure is being reported.',
}
const checked = result => { if (result.error) throw result.error; return result.data }
const escape = value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]))
const hash = value => createHash('sha256').update(value).digest('hex').slice(0, 16)
const hour = 3600000
const failures = new Set(['bounced', 'complained', 'suppressed', 'failed'])

export function scheduledSlot(job, now, allowance = 0) {
  const scheduled = new Date(now)
  scheduled.setUTCHours(monitoredJobs[job].hour, monitoredJobs[job].minute ?? 0, 0, 0)
  if (scheduled.getTime() + allowance > now.getTime()) scheduled.setUTCDate(scheduled.getUTCDate() - 1)
  return scheduled.toISOString()
}

// Keep repeated newsletter review incidents visible in run history without emailing
// the owner again on every daily schedule. Other errors retain daily alert semantics.
function newsletterIncidentKeys(result) {
  const keys=new Set()
  let generic=false
  function visit(value) {
    if(!value || typeof value!=='object') return
    if(value.held==='needs_review' && typeof value.newsletter_incident==='string' && value.newsletter_incident.length<=250) keys.add(hash(value.newsletter_incident))
    else if(['needs_review','provider_reconciliation_required','provider_status_requires_review','send_in_progress_or_requires_review'].includes(value.held)) generic=true
    if(Number(value.failed)>0 || value.error) generic=true
    Object.values(value).forEach(visit)
  }
  visit(result)
  return {keys:[...keys],generic}
}
export async function queueOperationalAlert(config, { job, reason, runId = null, occurredAt = new Date().toISOString(), result = null }) {
  if (!monitoredJobs[job] || !reasons[reason]) return
  if (reason === 'verification_test' && job !== 'storage-backups') return
  // Recovery events are created only by the atomic proof-checked database reconciler.
  if (reason === 'backup_recovered') return
  const recipients = checked(await config.db.rpc('aca_support_alert_recipients'))
  if (!Array.isArray(recipients) || !recipients.length) throw new Error('No trusted alert recipients')
  const slot = scheduledSlot(job, new Date(occurredAt))
  const incident=job==='newsletter-maintenance' && reason==='job_warning'?newsletterIncidentKeys(result):{keys:[],generic:true}
  const scopes=incident.keys.map(key=>'incident:'+key)
  if(!scopes.length || incident.generic) scopes.push(slot)
  for (const { email } of recipients) {
    const recipient = String(email).trim().toLowerCase()
    // Coalesce repeated failures of the same daily task, independently for each owner.
    for(const scope of scopes) checked(await config.db.from('aca_operational_alerts').upsert({
      event_key: `${job}:${scope}:${reason}${job === 'storage-backups' && runId ? `:run:${runId}` : ''}:${hash(recipient)}`,
      job, reason, run_id: runId, occurred_at: occurredAt, recipient,
    }, { onConflict: 'event_key', ignoreDuplicates: true }))
  }
}

async function settle(config, alert, values) {
  const row = checked(await config.db.from('aca_operational_alerts').update({
    ...values, claim_token: null, claim_expires_at: null,
  }).eq('id', alert.id).eq('claim_token', alert.claim_token).select('id').maybeSingle())
  if (!row) throw new Error('Alert claim changed')
}

export async function dispatchOperationalAlerts(config, now = new Date()) {
  if (!config?.resend || !config.emailFrom || !config.appUrl) throw new Error('Alert email is not configured')
  const recipients = checked(await config.db.rpc('aca_support_alert_recipients'))
  const trusted = new Set(recipients.map(({ email }) => String(email).trim().toLowerCase()))
  if (!trusted.size) throw new Error('No trusted alert recipients')
  let reconciliationFailed = false
  try { checked(await config.db.rpc('aca_reconcile_backup_alerts')) } catch { reconciliationFailed = true }
  try { checked(await config.db.rpc('aca_reconcile_installment_alerts')) } catch { reconciliationFailed = true }
  const alerts = checked(await config.db.rpc('aca_claim_operational_alerts'))
  const result = { submitted: 0, retry: 0, review: 0 }
  for (const alert of alerts) {
    try {
      if (!trusted.has(alert.recipient)) {
        await settle(config, alert, { status: 'review', last_error: 'Recipient is no longer an authorized owner.' })
        result.review++
        continue
      }
      const eventKey = `operations-alert:${alert.id}`
      const email = checked(await config.db.from('aca_email_events').select('id,status,provider_message_id,created_at').eq('event_key', eventKey).maybeSingle())
      // A provider reference proves submission, including later delivery failures.
      // Do not automatically resend a bounced or complained-about notification.
      if (email?.provider_message_id || ['sent', 'delivered'].includes(email?.status)) {
        const review = failures.has(email.status)
        await settle(config, alert, { status: review ? 'review' : 'sent', sent_at: review ? null : now.toISOString(), last_error: review ? 'Alert delivery needs review.' : null })
        result[review ? 'review' : 'submitted']++
        continue
      }
      // Resend retains keys for 24 hours. Leave uncertain older attempts for review.
      // first_attempt_at is set before sending and survives process interruption.
      // A later rejection cannot disprove acceptance of an earlier lost response.
      if (email && now.getTime() - Date.parse(alert.first_attempt_at) >= 23 * hour) {
        await settle(config, alert, { status: 'review', last_error: 'Earlier email submission could not be confirmed safely.' })
        result.review++
        continue
      }
      const label = monitoredJobs[alert.job].label
      const recovered = alert.reason === 'backup_recovered'
      let recoveryDetail = ''
      if (recovered) {
        const run = checked(await config.db.from('aca_automation_runs').select('id,job,status,finished_at,result').eq('id', alert.run_id).single())
        if (run.job !== 'storage-backups' || run.status !== 'completed' || !run.finished_at || !checked(await config.db.rpc('aca_backup_proof', { p_result: run.result }))) throw new Error('Recovery evidence needs review')
        const when = new Intl.DateTimeFormat('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Bangkok' }).format(new Date(run.finished_at))
        recoveryDetail = `<p>Recovery verified: ${escape(when)} Bangkok time. ${escape(run.result.fileCount)} files were saved, downloaded, decrypted and restored with their original hashes verified.</p><p>This confirms recovery of the earlier backup incident. System activity shows current status and preserves the original warning.</p>`
      }
      const title = recovered ? 'ACA backup recovered' : alert.reason === 'verification_test' ? 'ACA backup alert delivery test' : 'ACA system needs review'
      const control = new URL('/control-center/', config.appUrl).href
      // A malformed success response is uncertain, never proof of submission.
      const mailConfig = { ...config, resend: { emails: { async send(...args) {
        const response = await config.resend.emails.send(...args)
        if (!response?.error && !(response?.data?.id || response?.id)) throw new Error('Email submission is uncertain')
        return response
      } } } }
      await sendOperationalEmail(mailConfig, {
        eventKey, templateKey: 'automation_owner_alert', to: alert.recipient,
        subject: `${title} · ${label}`,
        metadata: { operational_alert_id: alert.id, automation_job: alert.job, reason: alert.reason, ...(recovered ? { recovery_run_id: alert.run_id } : {}) },
        html: `<div style="font-family:Arial,sans-serif;color:#102d4f;line-height:1.6"><h1>${title}</h1><p>${escape(label)}: ${escape(reasons[alert.reason])}</p>${recoveryDetail}<p>Recorded: ${escape(alert.occurred_at)}. Reference: ${escape(alert.id.slice(0, 8))}.</p><p><a href="${escape(control)}">Open the control center</a> and select System activity. Email center shows notification submission and delivery separately.</p></div>`,
      })
      await settle(config, alert, { status: 'sent', sent_at: now.toISOString(), last_error: null })
      result.submitted++
    } catch {
      const review = alert.attempts >= 3
      // Never include provider responses, learner details, or credentials in alerts.
      await settle(config, alert, { status: review ? 'review' : 'queued', next_attempt_at: new Date(now.getTime() + 15 * 60000).toISOString(), last_error: 'Alert email could not be confirmed.' })
      result[review ? 'review' : 'retry']++
    }
  }
  const review = await config.db.from('aca_operational_alerts').select('id', { count: 'exact', head: true }).eq('status', 'review')
  if (review.error) throw review.error
  result.review = review.count + Number(reconciliationFailed)
  return result
}

export async function checkOperationalRuns(config, now = new Date()) {
  const monitor = checked(await config.db.from('aca_operational_monitor').select('activated_at').eq('id', true).single())
  let issues = 0
  for (const job of Object.keys(monitoredJobs)) {
    let activatedAt = monitor.activated_at
    if (job === 'storage-backups') {
      const policy = checked(await config.db.from('aca_backup_automation').select('enabled,activated_at,credential_expires_at').eq('id', true).single())
      if (!policy.enabled) continue
      if (!policy.activated_at) throw new Error('Backup activation is incomplete')
      activatedAt = policy.activated_at
      if (policy.credential_expires_at && Date.parse(policy.credential_expires_at) <= now.getTime() + 72 * hour) {
        await queueOperationalAlert(config, { job, reason: 'credential_expiring', occurredAt: now.toISOString() })
        issues++
      }
    }
    const slot = scheduledSlot(job, now, 2 * hour)
    if (Date.parse(slot) < Date.parse(activatedAt)) continue
    const runs = checked(await config.db.from('aca_automation_runs').select('id,status,started_at,finished_at,result').eq('job', job).gte('started_at', slot).lte('started_at', now.toISOString()).order('started_at', { ascending: false }).limit(100))
    if (!runs.length) {
      await queueOperationalAlert(config, { job, reason: 'run_missing', occurredAt: slot })
      issues++
    }
    for (const run of runs) {
      const reason = ['failed', 'warning'].includes(run.status) ? `job_${run.status}` : !run.finished_at && now.getTime() - Date.parse(run.started_at) > (monitoredJobs[job].stalledMinutes ?? 15) * 60000 ? 'run_stalled' : null
      if (reason) {
        await queueOperationalAlert(config, { job, reason, runId: run.id, occurredAt: run.started_at, result:run.result })
        issues++
      }
    }
  }
  const delivery = await dispatchOperationalAlerts(config, now)
  return { issues, ...delivery, failed: delivery.retry + delivery.review }
}

export async function handleOperationalMaintenance(req, res, config) {
  const reply = (status, value) => { res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'private, no-store' }); res.end(JSON.stringify(value)) }
  if (req.method !== 'GET') return reply(405, { error: 'Method not allowed' })
  if (!config?.cronSecret || req.headers.authorization !== `Bearer ${config.cronSecret}`) return reply(401, { error: 'Unauthorized' })
  try { return reply(200, await checkOperationalRuns(config)) }
  catch { return reply(503, { error: 'Operational monitoring could not finish.' }) }
}
