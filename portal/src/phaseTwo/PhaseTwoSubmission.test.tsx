import {fireEvent,render,screen,waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {PhaseTwoSubmissionPanel} from './PhaseTwoSubmissionPanel'
import {PhaseTwoSubmissionAdmin} from './PhaseTwoSubmissionAdmin'
import type {Submission,SubmissionRecord,SubmissionFile} from './phaseTwoSubmissionApi'
const api=vi.hoisted(()=>({load:vi.fn(),prepare:vi.fn(),upload:vi.fn(),discard:vi.fn(),submit:vi.fn(),queue:vi.fn(),review:vi.fn(),download:vi.fn()}))
vi.mock('./phaseTwoSubmissionApi',()=>({loadSubmissionRecord:api.load,prepareSubmission:api.prepare,uploadSubmissionFile:api.upload,removeSubmissionFile:api.discard,submitFinal:api.submit,loadSubmissionQueue:api.queue,reviewSubmission:api.review,downloadSubmissionFile:api.download,SUBMISSION_FILE_ACCEPT:'.pdf'}))
const file:SubmissionFile={id:'file',request_id:'request',filename:'portfolio.pdf',byte_size:4,mime_type:'application/pdf',object_path:'receipt/file',uploaded:true}
const draft:Submission={id:'receipt',enrollment_id:'enrollment',revision:1,state:'draft',project_version:null,project_title:null,submitted_at:null,reviewed_at:null,rubric_reference:null,review_note:null,credential_id:null,files:[file]}
const received:Submission={...draft,state:'submitted',project_version:36,project_title:'My project',submitted_at:'2026-12-28T00:00:00Z'}
const state=(attempts:Submission[],can_prepare=true):SubmissionRecord=>({enrollment_id:'enrollment',can_prepare,attempts})
beforeEach(()=>{vi.clearAllMocks();api.load.mockResolvedValue(state([draft]));api.queue.mockResolvedValue([{...received,display_name:'Fixture Learner'}]);api.prepare.mockResolvedValue('receipt');api.upload.mockResolvedValue(undefined);api.submit.mockResolvedValue({id:'receipt',revision:1,submitted_at:received.submitted_at});api.review.mockResolvedValue(received)})
it('distinguishes a draft from an actual receipt and restores submitted state',async()=>{
 const user=userEvent.setup();render(<PhaseTwoSubmissionPanel enrollmentId="enrollment"/>)
 const button=await screen.findByRole('button',{name:'Submit final files for review'})
 expect(button).toHaveProperty('disabled',true);expect(screen.queryByText(/Receipt: receipt/)).toBeNull()
 await user.click(screen.getByRole('checkbox'));api.load.mockResolvedValue(state([received],false))
 await user.click(button);await screen.findByText('Receipt: receipt');expect(api.submit).toHaveBeenCalledWith('receipt');expect(screen.queryByRole('button',{name:'Submit final files for review'})).toBeNull()
})
it('will not submit until every reserved upload is confirmed; retains a resumable draft',async()=>{
 api.load.mockResolvedValue(state([{...draft,files:[{...file,uploaded:false}]}]))
 const user=userEvent.setup();render(<PhaseTwoSubmissionPanel enrollmentId="enrollment"/>)
 await user.click(await screen.findByRole('checkbox'));expect(screen.getByRole('button',{name:'Submit final files for review'})).toHaveProperty('disabled',true)
 await user.click(screen.getByRole('button',{name:'Resume upload'}));const selected=new File(['test'],'portfolio.pdf',{type:'application/pdf'})
 fireEvent.change(screen.getByLabelText('Choose the same file to resume'),{target:{files:[selected]}})
 api.load.mockResolvedValue(state([draft]));await user.click(screen.getByRole('button',{name:'Upload selected files'}));await waitFor(()=>expect(api.upload).toHaveBeenCalledWith({submissionId:'receipt',file:selected,existing:{...file,uploaded:false}}));expect(api.submit).not.toHaveBeenCalled()
})
it('does not manufacture delivery when a submit request fails; receipt must reload',async()=>{
 api.submit.mockRejectedValue(Error('Not confirmed'));const user=userEvent.setup();render(<PhaseTwoSubmissionPanel enrollmentId="enrollment"/>)
 await user.click(await screen.findByRole('checkbox'));await user.click(screen.getByRole('button',{name:'Submit final files for review'}));expect((await screen.findByRole('alert')).textContent).toContain('Not confirmed');expect(screen.queryByText(/Receipt: receipt/)).toBeNull()
})
it('shows credential decision and history after reload without re-opening learning',async()=>{
 api.load.mockResolvedValue(state([{...received,state:'credential_approved',reviewed_at:'2026-12-28T00:01:00Z',rubric_reference:'Governing rubric v2',review_note:'Human decision',credential_id:'credential-fixture'}],false))
 render(<PhaseTwoSubmissionPanel enrollmentId="enrollment"/>);expect(await screen.findByText('credential-fixture',{exact:false})).toBeTruthy();expect(screen.getByText(/Human decision/)).toBeTruthy();expect(screen.queryByRole('button',{name:'Start final submission'})).toBeNull()
})
it('reviewer must supply governing rubric, rationale and explicit human confirmation',async()=>{
 api.load.mockResolvedValue(state([received],false));const user=userEvent.setup();render(<PhaseTwoSubmissionAdmin/>)
 await user.click(await screen.findByRole('button',{name:'Open submission'}));const button=await screen.findByRole('button',{name:'Record reviewer decision'});expect(button).toHaveProperty('disabled',true)
 await user.type(screen.getByLabelText('Approved rubric name and version/reference'),'Governing rubric v2');await user.type(screen.getByLabelText('Feedback and evidence supporting the decision'),'Revision required');expect(button).toHaveProperty('disabled',true)
 await user.click(screen.getByRole('checkbox'));api.load.mockResolvedValue(state([{...received,state:'revision_requested',review_note:'Revision required',rubric_reference:'Governing rubric v2'}],false));await user.click(button)
 await waitFor(()=>expect(api.review).toHaveBeenCalledWith('receipt','revision_requested','Governing rubric v2','Revision required'));expect(await screen.findByText('Reviewer decision recorded.')).toBeTruthy()
})
