import { readFileSync } from 'node:fs'
import { pathToFileURL } from 'node:url'

export const REQUIRED = Object.freeze([
  'candidate-build', 'phase-one-learning-and-completion', 'phase-two-learning',
  'phase-two-submission-review-credential', 'enrollment-payment-access',
  'learner-privacy-and-role-isolation', 'protected-production-content',
  'bookstore-purchase-access-delivery-refunds', 'owner-operations',
  'operational-email-and-support', 'database-media-recovery',
  'approved-content-pricing-and-release', 'production-critical-path'
])
const revisionPattern = /^[0-9a-f]{40}$/
const nonblank = x => typeof x === 'string' && x.trim().length > 0
export function parseReleaseRecord(markdown) {
  const matches = [...markdown.matchAll(/<!-- ACA_RELEASE_EVIDENCE_START -->\r?\n```json\r?\n([\s\S]*?)\r?\n```\r?\n<!-- ACA_RELEASE_EVIDENCE_END -->/g)]
  if (matches.length !== 1) throw Error('Exactly one release evidence record is required in LEARNER-PORTAL.md.')
  const record = JSON.parse(matches[0][1])
  if (!record || !Array.isArray(record.gates)) throw Error('Invalid release evidence record.')
  return record
}
export function assessRelease(record, { candidate, deployment } = {}) {
  const blockers = []
  if (!revisionPattern.test(candidate ?? '') || !nonblank(deployment)) {
    blockers.push('Supply the exact 40-character production candidate commit and deployment identity.')
  }
  if (record.candidate !== candidate || record.deployment !== deployment) {
    blockers.push('Recorded evidence does not identify the requested candidate and deployment.')
  }
  const byId = new Map()
  for (const entry of record.gates) {
    if (!entry || !REQUIRED.includes(entry.id) || byId.has(entry.id)) {
      blockers.push('Unknown, invalid, or duplicate mandatory gate.'); continue
    }
    byId.set(entry.id, entry)
  }
  for (const id of REQUIRED) {
    const g = byId.get(id)
    if (!g || g.status !== 'verified') {
      blockers.push(id + ': ' + (g?.status ?? 'missing')); continue
    }
    if (g.candidate !== candidate || g.deployment !== deployment ||
        !nonblank(g.evidence) || !nonblank(g.verifiedBy) ||
        !nonblank(g.verifiedAt) || !Number.isFinite(Date.parse(g.verifiedAt))) {
      blockers.push(id + ': missing or stale candidate-specific verification evidence.')
    }
  }
  return { ready: blockers.length === 0, blockers }
}
export function main(args, markdown) {
  const candidate = args[args.indexOf('--candidate') + 1]
  const deployment = args[args.indexOf('--deployment') + 1]
  if (!args.includes('--candidate') || !args.includes('--deployment')) {
    return { ready:false, blockers:['Usage: npm run check:release -- --candidate <commit> --deployment <deployment-id>'] }
  }
  return assessRelease(parseReleaseRecord(markdown), { candidate, deployment })
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const result = main(process.argv.slice(2), readFileSync(new URL('../LEARNER-PORTAL.md', import.meta.url), 'utf8'))
    console.log(result.ready
      ? 'ACA RELEASE EVIDENCE GATE: PASS (mandatory evidence recorded for this candidate; evidence must be genuine)'
      : 'ACA RELEASE EVIDENCE GATE: BLOCKED\n' + result.blockers.map(x => '- ' + x).join('\n'))
    process.exitCode = result.ready ? 0 : 1
  } catch (error) { console.error('ACA RELEASE EVIDENCE GATE: BLOCKED — ' + error.message); process.exitCode = 1 }
}
