import {useEffect,useMemo,useState} from 'react'
import {supabase} from '../lib/supabase'
import {bookstoreClient,editionLabel,fileMime,orderedFiles,type DraftTitle,type FileInput,type RecoveryOrder} from './client'
import './bookstore.css'

type Pending={file:File;input:FileInput;uploadedId?:string;done?:boolean}
export function BookstoreAdmin({accessToken,origin}:{accessToken:string;origin:string}){
  const client=useMemo(()=>bookstoreClient(accessToken,origin),[accessToken,origin])
  const [email,setEmail]=useState(''),[lookup,setLookup]=useState<RecoveryOrder[]|null>(null),[lookupError,setLookupError]=useState(''),[lookupBusy,setLookupBusy]=useState(false)
  const [titles,setTitles]=useState<DraftTitle[]>([]),[titleId,setTitleId]=useState(''),[editionId,setEditionId]=useState('')
  const [queue,setQueue]=useState<Pending[]>([]),[busy,setBusy]=useState(false),[error,setError]=useState(''),[message,setMessage]=useState(''),[loading,setLoading]=useState(true),[reload,setReload]=useState(0)
  useEffect(()=>{
    const controller=new AbortController();setLoading(true);setError('')
    client.catalog(controller.signal).then(({titles})=>{if(!controller.signal.aborted){setTitles(titles);setTitleId(current=>titles.some(t=>t.id===current)?current:titles[0]?.id||'')}}).catch(e=>{if(!controller.signal.aborted)setError(e.message)}).finally(()=>{if(!controller.signal.aborted)setLoading(false)})
    return()=>controller.abort()
  },[client,reload])
  const title=titles.find(t=>t.id===titleId)
  const edition=title?.editions.find(e=>e.id===editionId)||title?.editions[0]
  const remaining=queue.some(item=>!item.done)
  function choose(files:FileList|null){
    if(!edition||edition.status!=='draft'||!files?.length)return
    setError('');setMessage('')
    const chosen=Array.from(files).sort((a,b)=>a.name.localeCompare(b.name,undefined,{numeric:true}))
    if(chosen.some(f=>!fileMime(f.name,edition.format)||f.size<1||f.size>52428800||f.name.length>200)){setError('Choose supported files up to 50 MB each.');return}
    const start=Math.max(-1,...edition.files.map(f=>f.position))+1
    if(start+chosen.length>10001){setError('This edition has reached its file position limit.');return}
    setQueue(chosen.map((file,index)=>({file,input:{editionId:edition.id,name:file.name,mimeType:fileMime(file.name,edition.format),sizeBytes:file.size,position:start+index}})))
  }
  async function upload(){
    setBusy(true);setError('');setMessage('')
    try{
      const items=[...queue]
      for(const [index,item] of items.entries()){
        if(item.done)continue
        let fileId=item.uploadedId
        if(!fileId){
          const prepared=await client.prepare(item.input)
          const result=await supabase.storage.from('aca-bookstore-files').uploadToSignedUrl(prepared.path,prepared.token,item.file,{contentType:item.input.mimeType})
          if(result.error)throw new Error('Private file upload failed. Retry to continue.')
          fileId=prepared.fileId
          items[index]={...item,uploadedId:fileId};setQueue([...items])
        }
        await client.register({...item.input,fileId})
        items[index]={...items[index],done:true};setQueue([...items])
      }
      setMessage('Selected files have been registered in the draft edition.');setReload(v=>v+1)
    }catch(e){setError(e instanceof Error?e.message:'Upload could not be completed.');}
    finally{setBusy(false)}
  }
  async function findAccess(event:React.FormEvent){
    event.preventDefault();setLookupBusy(true);setLookup(null);setLookupError('')
    try{setLookup((await client.recovery(email.trim())).orders)}catch(e){setLookupError(e instanceof Error?e.message:'Could not check access.')}finally{setLookupBusy(false)}
  }
  return <div className="cc-stack"><section className="cc-panel bs-admin">
    <div className="cc-panel-heading"><h2>Bookstore files</h2><button className="cc-button" disabled={busy||loading||remaining} onClick={()=>setReload(v=>v+1)}>Refresh</button></div>
    {error&&<p className="cc-alert" role="alert">{error}</p>}{message&&<p className="cc-notice" role="status">{message}</p>}
    {loading?<p role="status">Loading book records…</p>:titles.length===0?<p>No book records available.</p>:<>
      <div className="bs-fields">
        <label>Book<select value={titleId} disabled={busy||remaining} onChange={e=>{setTitleId(e.target.value);setEditionId('');setQueue([]);setMessage('')}}>{titles.map(t=><option key={t.id} value={t.id}>{t.title}</option>)}</select></label>
        <label>Edition<select value={edition?.id||''} disabled={busy||remaining} onChange={e=>{setEditionId(e.target.value);setQueue([]);setMessage('')}}>{title?.editions.map(e=><option key={e.id} value={e.id}>{editionLabel(e.format)} · v{e.version} · {e.status}</option>)}</select></label>
      </div>
      {edition&&<><h3>Registered files</h3>{edition.files.length?<ol className="bs-files">{orderedFiles(edition.files).map(f=><li key={f.id}><span>{f.display_name}</span><small>{(f.size_bytes/1048576).toFixed(1)} MB</small></li>)}</ol>:<p>No files registered for this edition.</p>}
      {edition.status==='draft'&&<div className="bs-upload"><label htmlFor="bs-upload">Add {edition.format==='audiobook'?'audio chapters':'manuscript files'}</label><input id="bs-upload" type="file" multiple disabled={busy||remaining} accept={edition.format==='audiobook'?'.mp3,.zip':'.pdf,.epub'} onChange={e=>{choose(e.target.files);e.target.value=''}}/><small>50 MB per file. Chapters are ordered by filename; use numbered filenames.</small>
      {queue.length>0&&<><ol className="bs-files">{queue.map(q=><li key={q.input.position}><span>{q.file.name}</span><small>{q.done?'Registered':q.uploadedId?'Registration pending':'Ready'}</small></li>)}</ol><div className="cc-inline"><button className="cc-button cc-primary" disabled={busy||!remaining} onClick={()=>void upload()}>{busy?'Working…':queue.some(q=>q.uploadedId&&!q.done)?'Retry registration':'Upload selected files'}</button><button className="cc-button" disabled={busy||queue.some(q=>q.uploadedId&&!q.done)} onClick={()=>setQueue([])}>Clear selection</button></div></>}
      </div>}</>}
    </>}
  </section><section className="cc-panel bs-admin bs-recovery">
    <div className="cc-panel-heading"><h2>Customer access</h2></div>
    <form onSubmit={findAccess}><label>Account email<input type="email" required value={email} onChange={e=>{setEmail(e.target.value);setLookup(null)}} disabled={lookupBusy}/></label><button className="cc-button cc-primary" disabled={lookupBusy}>{lookupBusy?'Checking…':'Check access'}</button></form>
    {lookupError&&<p className="cc-alert" role="alert">{lookupError}</p>}
    {lookup&&(!lookup.length?<p>No matching bookstore orders.</p>:<ul className="bs-files">{lookup.map(row=><li key={row.id}><div><strong>{row.title} · {editionLabel(row.format)}</strong><p>Order: {row.status} · Access: {row.access_status.replaceAll('_',' ')} · Email: {row.delivery_status.replaceAll('_',' ')}</p></div><small>{new Date(row.created_at).toLocaleDateString()}</small></li>)}</ul>)}
    <p className="cc-muted">For an active account, the reader can sign in again using My Books. The lookup does not grant access or send email.</p>
  </section></div>
}
