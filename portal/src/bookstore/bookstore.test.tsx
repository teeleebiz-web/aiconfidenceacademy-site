import {render,screen,waitFor,fireEvent} from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import {BookstoreAdmin} from './BookstoreAdmin'
import {MyBooks} from './MyBooks'
import {isBookstoreEntry,bookstoreReturnKey} from './bookstoreRoute'
import {bookstoreClient} from './client'

const {upload}=vi.hoisted(()=>({upload:vi.fn()}))
vi.mock('../lib/supabase',()=>({supabase:{storage:{from:()=>({uploadToSignedUrl:upload})}}}))
const reply=(data:unknown,status=200)=>({ok:status<400,status,json:async()=>data})
const title={id:'title',slug:'sample',name:'Test Book',author:'Author'}
const chapter={id:'chapter',name:'Chapter 1.mp3',mimeType:'audio/mpeg',sizeBytes:100,position:0,playable:true}
const ebook={id:'ebook',format:'ebook',version:"1",title,files:[{...chapter,id:'pdf',name:'Book.pdf',mimeType:'application/pdf',playable:false}]}
const audiobook={id:'audio',format:'audiobook',version:"1",title,files:[chapter,{...chapter,id:'chapter2',name:'Chapter 2.mp3',position:1}]}
const catalog={titles:[{id:'title',title:'Test Book',author:'Author',slug:'sample',editions:[{id:'audio',format:'audiobook',version:"1",status:'draft',files:[]},{id:'ebook',format:'ebook',version:"1",status:'published',files:[]}]}]}
afterEach(()=>{vi.unstubAllGlobals();vi.restoreAllMocks();localStorage.clear();upload.mockReset()})
it('routes only to the bookstore on explicit selection or a current authentication callback',()=>{
 const now=1000,storage={getItem:(key:string)=>key===bookstoreReturnKey?String(now+5000):null}
 expect(isBookstoreEntry(new URL('https://aca.test/learn/?view=bookstore'),storage,now)).toBe(true)
 expect(isBookstoreEntry(new URL('https://aca.test/learn/?code=example'),storage,now)).toBe(true)
 expect(isBookstoreEntry(new URL('https://aca.test/learn/?view=operations&code=example'),storage,now)).toBe(false)
 expect(isBookstoreEntry(new URL('https://aca.test/learn/'),storage,now)).toBe(false)
 expect(isBookstoreEntry(new URL('https://aca.test/learn/?code=example'),storage,now+6000)).toBe(false)
})
it('groups ebook and audio in one book and resumes the entitled chapter',async()=>{
 vi.spyOn(HTMLMediaElement.prototype,'pause').mockImplementation(()=>{})
 const fetcher=vi.fn(async(url:string,_init?:RequestInit)=>url.includes('/library')?reply({editions:[ebook,audiobook],nextCursor:null}):url.includes('/progress?')?reply({progress:{fileId:'chapter2',positionSeconds:42,revision:3,updatedAt:'2026-12-25'}}):url.includes('/playback')?reply({url:'https://fixture.invalid/audio',expiresIn:300}):reply({progress:{fileId:'chapter2',positionSeconds:54,revision:4}}))
 vi.stubGlobal('fetch',fetcher)
 const user=userEvent.setup()
 render(<MyBooks accessToken="test-token" userId="reader" onSignOut={()=>{}}/>)
 await screen.findByRole('heading',{name:'Test Book'})
 expect(screen.getAllByRole('heading',{name:'Test Book'})).toHaveLength(1)
 await user.click(screen.getByRole('button',{name:'Audiobook'}))
 const audio=await screen.findByLabelText('Audiobook audio player') as HTMLAudioElement
 expect((screen.getByLabelText('Chapter') as HTMLSelectElement).value).toBe('chapter2')
 fireEvent.loadedMetadata(audio)
 expect(audio.currentTime).toBe(42)
 audio.currentTime=54;fireEvent.pause(audio)
 await waitFor(()=>expect(fetcher.mock.calls.some(([url,init])=>url.endsWith('/progress')&&JSON.parse((init as RequestInit).body as string).expectedRevision===3)).toBe(true))
 expect(await screen.findByText('Listening position saved.')).toBeTruthy()
 await user.click(screen.getByRole('button',{name:'Ebook'}))
 expect(screen.getByText('Book.pdf')).toBeTruthy()
 expect(screen.queryByLabelText('Audiobook audio player')).toBeNull()
})
it('rejects unauthorized library requests without showing any content',async()=>{
 vi.stubGlobal('fetch',vi.fn(async()=>reply({error:'Account access required.'},403)))
 render(<MyBooks accessToken="denied" userId="reader" onSignOut={()=>{}}/>)
 expect((await screen.findByRole('alert')).textContent).toContain('Account access required.')
 expect(screen.queryByRole('button',{name:'Audiobook'})).toBeNull()
})
it('uploads chapters naturally ordered and retries registration without uploading twice',async()=>{
 const user=userEvent.setup();let failure=true
 const fetcher=vi.fn(async(url:string,init?:RequestInit)=>{
   const input=init?.body?JSON.parse(init.body as string):{}
   if(url.endsWith('draft-catalog'))return reply(catalog)
   if(url.endsWith('draft-upload'))return reply({fileId:'id-'+input.position,path:'path-'+input.position,token:'signed',editionId:'audio'})
   if(url.endsWith('draft-register')&&failure){failure=false;return reply({error:'Retry registration'},503)}
   return reply({file:{}})
 })
 upload.mockResolvedValue({data:{},error:null});vi.stubGlobal('fetch',fetcher)
 render(<BookstoreAdmin accessToken="owner" origin="https://fixture.invalid"/>)
 const chooser=await screen.findByLabelText('Add audio chapters')
 await user.upload(chooser,[new File(['x'],'Chapter 10.mp3',{type:'audio/mpeg'}),new File(['x'],'Chapter 2.mp3',{type:'audio/mpeg'})])
 await user.click(screen.getByRole('button',{name:'Upload selected files'}))
 expect((await screen.findByRole('alert')).textContent).toContain('Retry registration')
 expect(upload).toHaveBeenCalledTimes(1)
 await user.click(screen.getByRole('button',{name:'Retry registration'}))
 await screen.findByText('Selected files have been registered in the draft edition.')
 expect(upload).toHaveBeenCalledTimes(2)
 const prepared=fetcher.mock.calls.filter(([u])=>u.endsWith('draft-upload')).map(([,i])=>JSON.parse(i!.body as string))
 expect(prepared.map(p=>p.name)).toEqual(['Chapter 2.mp3','Chapter 10.mp3'])
 await user.selectOptions(screen.getByLabelText('Edition'),'ebook')
 expect(screen.queryByLabelText('Add manuscript files')).toBeNull()
})
it('sends bearer token and no-store on protected requests',async()=>{
 const fetcher=vi.fn(async()=>reply({editions:[],nextCursor:null}));vi.stubGlobal('fetch',fetcher)
 await bookstoreClient('secret-token','https://fixture.invalid').library()
 expect(fetcher).toHaveBeenCalledWith('https://fixture.invalid/api/bookstore/library',expect.objectContaining({cache:'no-store',headers:{Authorization:'Bearer secret-token'}}))
})

it('checks customer recovery via the owner-only endpoint without granting access',async()=>{
 const user=userEvent.setup()
 const fetcher=vi.fn(async(url:string,init?:RequestInit)=>url.endsWith('draft-catalog')?reply(catalog):reply({orders:[{id:'order',title:'Test Book',format:'audiobook',status:'paid',access_status:'active',delivery_status:'sent',delivery_attempts:1,created_at:'2026-12-25'}]}))
 vi.stubGlobal('fetch',fetcher)
 render(<BookstoreAdmin accessToken="owner" origin="https://fixture.invalid"/>)
 await screen.findByLabelText('Account email')
 await user.type(screen.getByLabelText('Account email'),'fixture@example.invalid')
 await user.click(screen.getByRole('button',{name:'Check access'}))
 expect(await screen.findByText('Order: paid · Access: active · Email: sent')).toBeTruthy()
 expect(fetcher.mock.calls.filter(([url])=>url.endsWith('access-recovery'))).toHaveLength(1)
})
