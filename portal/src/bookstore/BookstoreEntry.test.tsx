import {render,screen,waitFor} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {BookstoreEntry} from './BookstoreEntry'
import {bookstoreReturnKey} from './bookstoreRoute'
const auth=vi.hoisted(()=>({getSession:vi.fn(),onAuthStateChange:vi.fn(),signInWithOtp:vi.fn(),signInWithPassword:vi.fn(),signOut:vi.fn()}))
vi.mock('../lib/supabase',()=>({supabase:{auth}}))
beforeEach(()=>{
 auth.getSession.mockResolvedValue({data:{session:null},error:null})
 auth.onAuthStateChange.mockReturnValue({data:{subscription:{unsubscribe:vi.fn()}}})
 auth.signInWithOtp.mockResolvedValue({error:null})
})
afterEach(()=>{vi.unstubAllGlobals();vi.clearAllMocks();localStorage.clear();history.replaceState(null,'','/')})
for(const salesEnabled of [false,true])it('uses account creation only when server explicitly enables the bookstore: '+salesEnabled,async()=>{
 const status=vi.fn(async()=>({ok:true,json:async()=>({salesEnabled})}))
 vi.stubGlobal('fetch',status)
 history.replaceState(null,'','/learn/?view=bookstore')
 const user=userEvent.setup()
 render(<BookstoreEntry/>)
 await screen.findByRole('heading',{name:'Sign in to My Books'})
 await waitFor(()=>expect(status).toHaveBeenCalled())
 if(salesEnabled)await screen.findByText('Enter your email for a secure link to sign in or set up your bookstore account.')
 await user.type(screen.getByLabelText('Account email'),'reader@example.invalid')
 await user.click(screen.getByRole('button',{name:'Send my sign-in link'}))
 await waitFor(()=>expect(auth.signInWithOtp).toHaveBeenCalledWith({email:'reader@example.invalid',options:{shouldCreateUser:salesEnabled,emailRedirectTo:location.origin+'/learn/'}}))
 expect(Number(localStorage.getItem(bookstoreReturnKey))).toBeGreaterThan(Date.now())
})
