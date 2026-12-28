import { useEffect, useRef, useState } from 'react'
import { downloadSubmissionFile,loadSubmissionQueue,loadSubmissionRecord,reviewSubmission,type QueueRow,type SubmissionRecord,type SubmissionFile } from './phaseTwoSubmissionApi'
import { submissionLabel } from './PhaseTwoSubmissionPanel'
import './phaseTwoSubmission.css'
type Decision='revision_requested'|'credential_approved'|'not_approved'
export function PhaseTwoSubmissionAdmin(){
 const [rows,setRows]=useState<QueueRow[]>([]),[offset,setOffset]=useState(0),[record,setRecord]=useState<SubmissionRecord|null>(null),[selected,setSelected]=useState<string|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[loaded,setLoaded]=useState(false)
 const [decision,setDecision]=useState<Decision>('revision_requested'),[rubric,setRubric]=useState(''),[note,setNote]=useState(''),[confirmed,setConfirmed]=useState(false),[notice,setNotice]=useState('')
 const generation=useRef(0),locked=useRef(false)
 async function refreshQueue(page:number,gen=generation.current){
   try{const list=await loadSubmissionQueue(page);if(gen===generation.current){setRows(list);setLoaded(true)}}
   catch(e){if(gen===generation.current){setLoaded(false);setError(e instanceof Error?e.message:'Reviewer queue unavailable.')}}
 }
 useEffect(()=>{generation.current++;setError('');setLoaded(false);void refreshQueue(offset);return()=>{generation.current++}},[offset])
 const active=record?.attempts.find(s=>s.id===selected)
 async function open(row:QueueRow){
   generation.current++;const gen=generation.current;setSelected(row.id);setRecord(null);setDecision('revision_requested');setNote('');setRubric('');setConfirmed(false);setNotice('');setError('')
   try{const r=await loadSubmissionRecord(row.enrollment_id);if(gen===generation.current)setRecord(r)}
   catch(e){if(gen===generation.current)setError(e instanceof Error?e.message:'Submission could not load.')}
 }
 async function decide(){
  if(!active||active.state!=='submitted'||!confirmed||!rubric.trim()||!note.trim()||locked.current)return
  locked.current=true;setBusy(true);setError('');setNotice('');const gen=generation.current
  try{await reviewSubmission(active.id,decision,rubric,note);if(gen===generation.current){setNotice('Reviewer decision recorded.');setRecord(await loadSubmissionRecord(active.enrollment_id));setConfirmed(false);await refreshQueue(offset,gen)}}
  catch(e){if(gen===generation.current)setError(e instanceof Error?e.message:'Decision not confirmed. Reopen the submission to check.')}
  finally{locked.current=false;if(gen===generation.current)setBusy(false)}
 }
 async function download(file:SubmissionFile){try{await downloadSubmissionFile(file)}catch(e){setError(e instanceof Error?e.message:'Download failed.')}}
 return <section className="aca-submission" aria-labelledby="aca-review-queue">
  <h2 id="aca-review-queue">Phase Two final submissions</h2>
  <p>Record a decision only after inspecting the final files and applying the governing approved rubric. AI does not grant credentials.</p>
  {error?<p role="alert">{error}</p>:null}{notice?<p role="status">{notice}</p>:null}
  <button type="button" disabled={busy} onClick={()=>{setError('');void refreshQueue(offset)}}>Refresh review queue</button>
  {!loaded?<p role="status">The review queue has not loaded.</p>:rows.length===0?<p>No received submissions on this page.</p>:rows.map(row=><div className="aca-submission-file" key={row.id}><span><strong>{row.display_name||'Learner'}</strong> · {row.project_title} · revision {row.revision} · {submissionLabel[row.state]}</span><button type="button" disabled={busy} onClick={()=>void open(row)}>Open submission</button></div>)}
  <button type="button" disabled={busy||offset===0} onClick={()=>{setSelected(null);setRecord(null);setOffset(n=>Math.max(0,n-25))}}>Previous page</button>
  <button type="button" disabled={busy||!loaded||rows.length<25} onClick={()=>{setSelected(null);setRecord(null);setOffset(n=>n+25)}}>Next page</button>
  {selected&&!active?<p role="status">Submission details not loaded.</p>:null}
  {active?<article className="aca-submission-card">
   <h3>{active.project_title} — revision {active.revision}</h3><p>{submissionLabel[active.state]} · Receipt {active.id} · Project version {active.project_version}</p>
   {active.files.map(file=><div className="aca-submission-file" key={file.id}><span>{file.filename}{!file.uploaded?' — file unavailable':''}</span><button type="button" disabled={!file.uploaded} onClick={()=>void download(file)}>Download for review</button></div>)}
   {active.state==='submitted'?<>
    <label>Approved rubric name and version/reference<input value={rubric} maxLength={250} onChange={e=>{setRubric(e.target.value);setConfirmed(false)}} disabled={busy}/></label>
    <label>Reviewer decision<select value={decision} onChange={e=>{setDecision(e.target.value as Decision);setConfirmed(false)}} disabled={busy}><option value="revision_requested">Request revision</option><option value="credential_approved">Approve credential</option><option value="not_approved">Do not approve</option></select></label>
    <label>Feedback and evidence supporting the decision<textarea value={note} maxLength={4000} rows={5} onChange={e=>{setNote(e.target.value);setConfirmed(false)}} disabled={busy}/></label>
    <label><input type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)} disabled={busy}/> I reviewed the actual files against the governing rubric and take responsibility for this decision.</label>
    <button type="button" disabled={busy||!confirmed||!rubric.trim()||!note.trim()||active.files.some(f=>!f.uploaded)||!active.files.length} onClick={()=>void decide()}>Record reviewer decision</button>
   </>:<><p>Rubric: {active.rubric_reference}</p><p className="aca-submission-note">{active.review_note}</p>{active.credential_id?<p>Credential record: {active.credential_id}</p>:null}</>}
  </article>:null}
 </section>
}
