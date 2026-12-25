import {useEffect,useMemo,useState} from 'react'
import {BookPlayer} from './BookPlayer'
import {bookstoreClient,editionLabel,orderedFiles,type Edition} from './client'
import './bookstore.css'

export function MyBooks({accessToken,userId,onSignOut}:{accessToken:string;userId:string;onSignOut:()=>void}){
  const client=useMemo(()=>bookstoreClient(accessToken),[accessToken])
  const [editions,setEditions]=useState<Edition[]>([]),[selected,setSelected]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState(''),[downloadId,setDownloadId]=useState(''),[refresh,setRefresh]=useState(0)
  const [awaitingDelivery,setAwaitingDelivery]=useState(()=>new URL(location.href).searchParams.get('purchase')==='received')
  useEffect(()=>{
    const abort=new AbortController()
    async function load(){
      setLoading(true);setError('')
      try{
        let after:string|undefined,all:Edition[]=[]
        do{const page=await client.library(after,abort.signal);all=all.concat(page.editions);if(page.nextCursor===after)throw Error('Library pagination could not continue.');after=page.nextCursor||undefined}while(after&&!abort.signal.aborted)
        if(!abort.signal.aborted){setEditions(all);setSelected(id=>all.some(e=>e.id===id)?id:'')}
      }catch(e){if(!abort.signal.aborted){setEditions([]);setSelected('');setError(e instanceof Error?e.message:'The library could not be opened.')}}
      finally{if(!abort.signal.aborted)setLoading(false)}
    }
    void load()
    return()=>abort.abort()
  },[client,refresh])
  useEffect(()=>{
    if(!awaitingDelivery)return
    const started=Date.now()
    const timer=setInterval(()=>{if(Date.now()-started>=120000){setAwaitingDelivery(false);clearInterval(timer)}else setRefresh(v=>v+1)},10000)
    return()=>clearInterval(timer)
  },[awaitingDelivery])
  const groups=Object.values(editions.reduce<Record<string,Edition[]>>((out,edition)=>{(out[edition.title.id]??=[]).push(edition);return out},{}))
  async function download(fileId:string){
    setError('');setDownloadId(fileId)
    try{const {url}=await client.download(fileId);window.location.assign(url)}
    catch(e){setError(e instanceof Error?e.message:'Download unavailable.')}
    finally{setDownloadId('')}
  }
  const active=editions.find(e=>e.id===selected)
  return <main className="bs-library">
    <header className="bs-header"><div><p className="eyebrow">AI Confidence Academy</p><h1>My Books</h1></div><div className="bs-format-tabs"><button className="bs-secondary" disabled={loading} onClick={()=>setRefresh(v=>v+1)}>Refresh library</button><button className="bs-secondary" onClick={onSignOut}>Sign out</button></div></header>
    {error&&<p role="alert" className="bs-error">{error} <button className="bs-secondary" onClick={()=>setRefresh(v=>v+1)}>Retry</button></p>}
    {loading&&<p role="status">Loading your library…</p>}
    {awaitingDelivery&&<p role="status">Checking for your book. Your library refreshes automatically for two minutes.</p>}
    {!loading&&!error&&!groups.length&&<div className="bs-book"><h2>Your library is empty</h2><p>Your available books will appear here.</p><a href="/library/">Return to bookstore</a></div>}
    <div className="bs-grid">{groups.map(group=><article className="bs-book" key={group[0].title.id}><h2>{group[0].title.name}</h2><p>{group[0].title.author}</p><div className="bs-format-tabs" aria-label="Available editions">{group.map(e=><button type="button" key={e.id} aria-pressed={selected===e.id} onClick={()=>setSelected(e.id)}>{editionLabel(e.format)}{group.filter(other=>other.format===e.format).length>1?' · v'+e.version:''}</button>)}</div></article>)}</div>
    {active&&<section className="bs-book bs-details" aria-label={active.title.name+' '+editionLabel(active.format)}><div className="bs-detail-heading"><h2>{active.title.name} · {editionLabel(active.format)}</h2><button className="bs-secondary" onClick={()=>setSelected('')}>Close</button></div>
    {active.format==='audiobook'&&active.files.some(f=>f.playable)&&<BookPlayer key={active.id} edition={active} userId={userId} client={client}/>}
    <h3>Files</h3>
    {active.files.length?<ul className="bs-files">{orderedFiles(active.files).map(f=><li key={f.id}><span>{f.name}</span><button className="bs-secondary" disabled={!!downloadId} onClick={()=>void download(f.id)}>{downloadId===f.id?'Preparing…':'Download'}</button></li>)}</ul>:<p>No files are available for this edition.</p>}
    </section>}
  </main>
}
