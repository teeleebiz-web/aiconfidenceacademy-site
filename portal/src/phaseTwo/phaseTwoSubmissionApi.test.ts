import { submissionFileType, uploadSubmissionFile, submitFinal } from './phaseTwoSubmissionApi'
const api=vi.hoisted(()=>({rpc:vi.fn(),upload:vi.fn(),from:vi.fn()}))
vi.mock('../lib/supabase',()=>({supabase:{rpc:api.rpc,storage:{from:api.from}}}))
beforeEach(()=>{vi.clearAllMocks();api.from.mockReturnValue({upload:api.upload});api.upload.mockResolvedValue({error:null});api.rpc.mockResolvedValue({data:{id:'f',object_path:'reserved/file',uploaded:false},error:null})})
it('validates file type and size before making a reservation',async()=>{
 expect(()=>submissionFileType({name:'bad.exe',size:1})).toThrow()
 expect(()=>submissionFileType({name:'big.pdf',size:26214401})).toThrow()
 expect(()=>submissionFileType({name:'bad/path.pdf',size:10})).toThrow()
 await expect(uploadSubmissionFile({submissionId:'s',file:new File(['x'],'bad.exe')})).rejects.toThrow()
 expect(api.rpc).not.toHaveBeenCalled()
})
it('uploads only to the server-reserved private object and never overwrites',async()=>{
 const file=new File(['test'],'portfolio.pdf',{type:'application/pdf'})
 await uploadSubmissionFile({submissionId:'s',file})
 expect(api.rpc).toHaveBeenCalledWith('aca_phase_two_reserve_submission_file',expect.objectContaining({p_submission_id:'s',p_filename:'portfolio.pdf',p_size:4,p_mime:'application/pdf'}))
 expect(api.from).toHaveBeenCalledWith('aca-phase-two-submissions')
 expect(api.upload).toHaveBeenCalledWith('reserved/file',file,{upsert:false,contentType:'application/pdf'})
})
it('resume reuses the exact reserved path and rejects a different file',async()=>{
 const existing={id:'f',request_id:'r',filename:'portfolio.pdf',byte_size:4,mime_type:'application/pdf',object_path:'reserved/file',uploaded:false}
 await expect(uploadSubmissionFile({submissionId:'s',file:new File(['different'],'portfolio.pdf'),existing})).rejects.toThrow()
 await uploadSubmissionFile({submissionId:'s',file:new File(['test'],'portfolio.pdf'),existing})
 expect(api.rpc).not.toHaveBeenCalled();expect(api.upload).toHaveBeenCalledOnce()
})
it('does not present an invented receipt when the server rejects submission',async()=>{
 api.rpc.mockResolvedValue({data:null,error:{message:'Upload all retained files before submitting'}})
 await expect(submitFinal('s')).rejects.toThrow('Upload all retained files before submitting')
})
