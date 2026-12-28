import { useCallback, useEffect, useRef, useState } from 'react'
import { downloadSubmissionFile, loadSubmissionRecord, prepareSubmission, removeSubmissionFile, submitFinal, uploadSubmissionFile, SUBMISSION_FILE_ACCEPT, type SubmissionRecord, type SubmissionFile } from './phaseTwoSubmissionApi'
import './phaseTwoSubmission.css'
export const submissionLabel={draft:'Draft — not submitted',submitted:'Received — awaiting review',revision_requested:'Revision requested',credential_approved:'Credential approved',not_approved:'Not approved'} as const
const date=(value:string|null)=>value?new Date(value).toLocaleString():''
export function PhaseTwoSubmissionPanel({enrollmentId}:{enrollmentId:string}){
 const [record,setRecord]=useState<SubmissionRecord|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[confirmed,setConfirmed]=useState(false)
 const [selected,setSelected]=useState<File[]>([]),[resume,setResume]=useState<SubmissionFile|null>(null)
 const generation=useRef(0),locked=useRef(false),readSequence=useRef(0)
 const [fileInputVersion,setFileInputVersion]=useState(0)
 const refresh=useCallback(async(clearError=true)=>{
   const id=generation.current,sequence=++readSequence.current
   try{const next=await loadSubmissionRecord(enrollmentId);if(id===generation.current&&sequence===readSequence.current){setRecord(next);if(clearError)setError('')}}
   catch(e){if(id===generation.current&&sequence===readSequence.current){setError(e instanceof Error?e.message:'Submission records could not load.')}}
 },[enrollmentId])
 useEffect(()=>{generation.current++;setRecord(null);setSelected([]);setResume(null);setConfirmed(false);setNotice('');setError('');void refresh();return()=>{generation.current++}},[refresh])
 const current=record?.attempts[0]
 async function act(action:()=>Promise<unknown>,success:string){
   if(locked.current)return;locked.current=true;setBusy(true);setError('');setNotice('');setConfirmed(false)
   const id=generation.current
   try{await action();if(id===generation.current){setNotice(success);setSelected([]);setResume(null);setConfirmed(false)}}
   catch(e){if(id===generation.current)setError(e instanceof Error?e.message:'The request was not confirmed.')}
   finally{if(id===generation.current){setSelected([]);setFileInputVersion(v=>v+1);await refresh(false);setBusy(false)}locked.current=false}
 }
 return <section className="aca-submission" aria-labelledby="aca-submission-title">
  <h2 id="aca-submission-title">Final submission &amp; credential</h2>
  <p>Submit the final files from your continuing Project Record. The Academy records receipt; an authorized human reviewer makes the credential decision using the approved rubric.</p>
  {error?<p role="alert">{error}</p>:null}{notice?<p role="status">{notice}</p>:null}
  <button type="button" disabled={busy} onClick={()=>void refresh()}>Refresh submission record</button>
  {!record?<p role="status">Your submission record has not loaded.</p>:<>
   {!current?<p>No final submission has been received.</p>:null}
   {record.can_prepare&&(!current||current.state==='revision_requested')?<button type="button" disabled={busy} onClick={()=>void act(()=>prepareSubmission(enrollmentId),'Draft opened. No submission receipt has been issued.')}>{current?'Start revised submission':'Start final submission'}</button>:null}
   {!record.can_prepare&&(!current||current.state==='draft'||current.state==='revision_requested')?<p>Submission is not currently available. Complete and save your closeout work during the final submission window, or contact Academy support if you need help.</p>:null}
   {current?.state==='draft'?<div className="aca-submission-card">
    <h3>Draft revision {current.revision}</h3>
    {current.files.map(file=><div className="aca-submission-file" key={file.id}><span>{file.filename} · {file.uploaded?'Uploaded':'Upload not confirmed'}</span>
      {!file.uploaded&&record.can_prepare?<button type="button" disabled={busy} onClick={()=>{setResume(file);setSelected([])}}>Resume upload</button>:null}
      <button type="button" disabled={busy} onClick={()=>void act(()=>removeSubmissionFile(current.id,file.id),'Draft file removed.')}>Remove draft file</button></div>)}
    {record.can_prepare?<>
    <label>{resume?'Choose the same file to resume':'Choose final files (up to five, 25 MB each)'}
      <input key={(resume?.id||'new')+fileInputVersion} type="file" accept={SUBMISSION_FILE_ACCEPT} multiple={!resume} disabled={busy} onChange={e=>{setSelected(Array.from(e.target.files??[]));setConfirmed(false)}}/></label>
    {resume?<button type="button" disabled={busy} onClick={()=>{setResume(null);setSelected([])}}>Cancel resume</button>:null}
    <button type="button" disabled={busy||selected.length===0||(!resume&&selected.length+current.files.length>5)}
     onClick={()=>void act(async()=>{for(const file of selected)await uploadSubmissionFile({submissionId:current.id,file,existing:resume??undefined})},'Upload request finished. Check the recorded file status before submitting.')}>Upload selected files</button>
    <label><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/> I checked these final files, privacy permissions and evidence for my submission.</label>
    <button type="button" disabled={busy||!confirmed||selected.length>0||!current.files.length||current.files.some(f=>!f.uploaded)} onClick={()=>void act(()=>submitFinal(current.id),'Submission request finished. Your recorded receipt appears below after verification.')}>Submit final files for review</button>
    </>:null}
   </div>:null}
   {record.attempts.filter(s=>s.state!=='draft').map(s=><article key={s.id} className="aca-submission-card">
     <h3>Revision {s.revision} — {submissionLabel[s.state]}</h3>
     <p>Receipt: {s.id}</p><p>Received: {date(s.submitted_at)} · Project version {s.project_version}</p>
     {s.files.map(file=><div key={file.id} className="aca-submission-file"><span>{file.filename}</span><button type="button" disabled={busy||!file.uploaded} onClick={()=>void act(()=>downloadSubmissionFile(file),'File download requested.')}>Download</button></div>)}
     {s.reviewed_at?<><p>Reviewed: {date(s.reviewed_at)}</p><p>Rubric: {s.rubric_reference}</p><p className="aca-submission-note">{s.review_note}</p></>:null}
     {s.credential_id?<p><strong>Credential record:</strong> {s.credential_id}</p>:null}
   </article>)}
  </>}
 </section>
}
