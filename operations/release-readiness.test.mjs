import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { assessRelease, parseReleaseRecord, REQUIRED, main } from './release-readiness.mjs'
const candidate='a'.repeat(40), deployment='fixture-deployment'
const target={candidate,deployment}
const good=()=>({candidate,deployment,gates:REQUIRED.map(id=>({id,status:'verified',candidate,deployment,evidence:'Fixture proof',verifiedBy:'Fixture reviewer',verifiedAt:'2026-12-28T00:00:00Z'}))})
test('all required candidate-specific evidence passes; an isolated build does not',()=>{
  assert.equal(assessRelease(good(),target).ready,true)
  const record=good();record.gates=record.gates.slice(0,1)
  assert.equal(assessRelease(record,target).ready,false)
})
test('missing, open, deferred, duplicate, unknown and stale gates fail closed',()=>{
  for(const mutate of [
    r=>r.gates.pop(),r=>r.gates[2].status='built',r=>r.gates[2].status='deferred',
    r=>r.gates.push(r.gates[0]),r=>r.gates.push({...r.gates[0],id:'other'}),
    r=>r.gates[2].candidate='b'.repeat(40),r=>r.gates[2].deployment='old',
    r=>r.gates[2].evidence='',r=>r.gates[2].verifiedBy='',r=>r.gates[2].verifiedAt='not a date'
  ]){const r=good();mutate(r);assert.equal(assessRelease(r,target).ready,false)}
})
test('cannot reuse evidence from a different candidate or deployment',()=>{
  assert.equal(assessRelease(good(),{candidate:'b'.repeat(40),deployment}).ready,false)
  assert.equal(assessRelease(good(),{candidate,deployment:'different'}).ready,false)
  assert.equal(assessRelease(good(),{}).ready,false)
})
test('record parser requires a single well-formed record',()=>{
  const md='<!-- ACA_RELEASE_EVIDENCE_START -->\n```json\n'+JSON.stringify(good())+'\n```\n<!-- ACA_RELEASE_EVIDENCE_END -->'
  assert.deepEqual(parseReleaseRecord(md),good())
  assert.throws(()=>parseReleaseRecord('No evidence'))
  assert.throws(()=>parseReleaseRecord(md+'\n'+md))
  assert.equal(main([],md).ready,false)
})
test('actual continuity record cannot omit or duplicate mandatory requirements',()=>{
  const record=parseReleaseRecord(readFileSync(new URL('../LEARNER-PORTAL.md',import.meta.url),'utf8'))
  assert.deepEqual(record.gates.map(g=>g.id).sort(),[...REQUIRED].sort())
})
