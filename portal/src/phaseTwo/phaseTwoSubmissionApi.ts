import { supabase } from '../lib/supabase'
export type SubmissionState = 'draft' | 'submitted' | 'revision_requested' | 'credential_approved' | 'not_approved'
export type SubmissionFile = { id:string; request_id:string; filename:string; byte_size:number; mime_type:string; object_path:string; uploaded:boolean }
export type Submission = { id:string; enrollment_id:string; revision:number; state:SubmissionState; project_version:number|null; project_title:string|null; submitted_at:string|null; reviewed_at:string|null; rubric_reference:string|null; review_note:string|null; credential_id:string|null; files:SubmissionFile[] }
export type SubmissionRecord = { enrollment_id:string; can_prepare:boolean; attempts:Submission[] }
export type QueueRow = Omit<Submission,'files'|'rubric_reference'|'review_note'|'credential_id'> & { display_name:string|null }
type Decision = 'revision_requested' | 'credential_approved' | 'not_approved'
const bucket='aca-phase-two-submissions'
const extensions:Record<string,string>={pdf:'application/pdf',zip:'application/zip',docx:'application/vnd.openxmlformats-officedocument.wordprocessingml.document',png:'image/png',jpg:'image/jpeg',jpeg:'image/jpeg',txt:'text/plain'}
export const SUBMISSION_FILE_ACCEPT='.pdf,.zip,.docx,.png,.jpg,.jpeg,.txt'
export function submissionFileType(file:Pick<File,'name'|'size'>) {
 const type=extensions[file.name.split('.').pop()?.toLowerCase()||'']
 if(!type || !file.size || file.size>26214400 || file.name.length>180 || /[\x00-\x1f/\\]/.test(file.name)) throw Error('Choose a PDF, ZIP, DOCX, image or text file up to 25 MB.')
 return type
}
async function rpc<T>(name:string,args?:Record<string,unknown>):Promise<T>{
 const {data,error}=await supabase.rpc(name,args)
 if(error) {
  const safe=['Required coursework and enrollment eligibility must be verified before credential approval','Upload all retained files before submitting','Submission is not available','Submission file limit reached','This submission has already been decided or is not submitted','Submission file recovery is required before review'];
  throw Error(safe.includes(error.message)?error.message:'The Academy could not complete this request. Refresh the record and try again.')
 }
 return data as T
}
export const loadSubmissionEnrollment=()=>rpc<string|null>('aca_phase_two_submission_enrollment')
export const loadSubmissionRecord=(enrollmentId:string)=>rpc<SubmissionRecord>('aca_phase_two_submission_state',{p_enrollment_id:enrollmentId})
export const prepareSubmission=(enrollmentId:string)=>rpc<string>('aca_phase_two_prepare_submission',{p_enrollment_id:enrollmentId})
export const removeSubmissionFile=(submissionId:string,fileId:string)=>rpc<void>('aca_phase_two_discard_submission_file',{p_submission_id:submissionId,p_file_id:fileId})
export const submitFinal=(submissionId:string)=>rpc<{id:string;revision:number;submitted_at:string}>('aca_phase_two_submit_final',{p_submission_id:submissionId})
export const loadSubmissionQueue=(offset:number)=>rpc<QueueRow[]>('aca_phase_two_submission_queue',{p_offset:offset})
export const reviewSubmission=(submissionId:string,decision:Decision,rubricReference:string,note:string)=>rpc<Submission>('aca_phase_two_review_final',{p_submission_id:submissionId,p_decision:decision,p_rubric_reference:rubricReference,p_note:note})
export async function uploadSubmissionFile(input:{submissionId:string;file:File;existing?:SubmissionFile}){
 const {submissionId,file,existing}=input
 const mime=submissionFileType(file)
 if(existing&&(existing.filename!==file.name||existing.byte_size!==file.size||existing.mime_type!==mime)) throw Error('Choose the same file to resume this upload, or remove the draft entry first.')
 const f=existing??await rpc<SubmissionFile>('aca_phase_two_reserve_submission_file',{p_submission_id:submissionId,p_request_id:crypto.randomUUID(),p_filename:file.name,p_size:file.size,p_mime:mime})
 if(f.uploaded) return
 const {error}=await supabase.storage.from(bucket).upload(f.object_path,file,{upsert:false,contentType:mime})
 if(error) throw Error('Upload was not confirmed. Refresh to check whether it arrived, then resume if needed.')
}
export async function downloadSubmissionFile(file:SubmissionFile){
 if(!file.uploaded) throw Error('This file has not been confirmed.')
 const {data,error}=await supabase.storage.from(bucket).download(file.object_path)
 if(error || !data) throw Error('The file is unavailable. Please retry.')
 const url=URL.createObjectURL(data)
 const link=document.createElement('a')
 link.href=url;link.download=file.filename
 document.body.appendChild(link);link.click();link.remove()
 setTimeout(()=>URL.revokeObjectURL(url),1000)
}
