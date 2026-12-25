import {useEffect,useRef,useState} from 'react'
import {BookstoreRequestError,orderedFiles,type Bookmark,type BookFile,type BookstoreClient,type Edition} from './client'

type LocalBookmark={fileId:string;positionSeconds:number;revision:number}
export function BookPlayer({edition,client,userId}:{edition:Edition;client:BookstoreClient;userId:string}){
  const chapters=orderedFiles(edition.files.filter(f=>f.playable))
  const audio=useRef<HTMLAudioElement>(null),latestClient=useRef(client)
  latestClient.current=client
  const active=useRef(true),request=useRef(0),revision=useRef(0),ready=useRef(false),saving=useRef(false),blocked=useRef(false),last=useRef<LocalBookmark|null>(null)
  const current=useRef<BookFile|null>(null),resume=useRef(0),autoPlay=useRef(false),renewal=useRef<ReturnType<typeof setTimeout>|null>(null),refreshing=useRef(false),expiresAt=useRef(0)
  const [file,setFile]=useState<BookFile|null>(null),[src,setSrc]=useState(''),[loading,setLoading]=useState(true),[error,setError]=useState(''),[conflict,setConflict]=useState(false),[speed,setSpeed]=useState(1),[saved,setSaved]=useState('')
  const key='aca.bookmark.v1:'+userId+':'+edition.id
  function localRead():LocalBookmark|null{try{return JSON.parse(localStorage.getItem(key)||'null')}catch{return null}}
  function localWrite(value:LocalBookmark){try{localStorage.setItem(key,JSON.stringify(value))}catch{/* Browser storage may be disabled. */}}
  function localClear(){try{localStorage.removeItem(key)}catch{/* Optional fallback. */}}
  function clearRenewal(){if(renewal.current)clearTimeout(renewal.current);renewal.current=null}
  async function open(chapter:BookFile,position=0,play=false,renew=false){
    const seq=++request.current
    clearRenewal();ready.current=false;refreshing.current=renew
    if(audio.current&&!renew)audio.current.pause()
    if(!renew){setSrc('');setLoading(true)}
    setError('');current.current=chapter;setFile(chapter)
    try{
      const signed=await latestClient.current.playback(chapter.id)
      if(!active.current||seq!==request.current)return
      // Capture the latest seek position before replacing a signed source.
      if(renew&&audio.current){position=audio.current.currentTime;play=!audio.current.paused;audio.current.pause()}
      resume.current=position;autoPlay.current=play;expiresAt.current=Date.now()+signed.expiresIn*1000;setSrc(signed.url);setLoading(false)
      renewal.current=setTimeout(()=>{if(active.current&&current.current?.id===chapter.id&&audio.current&&!audio.current.paused)void open(chapter,audio.current.currentTime,true,true)},Math.max(1000,(signed.expiresIn-35)*1000))
    }catch(e){if(active.current&&seq===request.current){audio.current?.pause();setSrc('');setLoading(false);setError(e instanceof Error?e.message:'Playback could not be opened.')}}
    finally{if(seq===request.current)refreshing.current=false}
  }
  async function restore(){
    const seq=++request.current;clearRenewal();ready.current=false
    audio.current?.pause();setSrc('');setLoading(true);setError('');setConflict(false);blocked.current=false
    try{
      const {progress}=await latestClient.current.progress(edition.id)
      if(!active.current||seq!==request.current)return
      revision.current=progress?.revision||0
      const cached=localRead()
      const bookmark:Bookmark|LocalBookmark|null=(cached?.revision===revision.current&&Number.isFinite(cached.positionSeconds))?cached:progress
      const chapter=chapters.find(c=>c.id===bookmark?.fileId)||chapters[0]
      last.current=progress
      if(chapter)await open(chapter,bookmark?.fileId===chapter.id?bookmark.positionSeconds:0)
      else setLoading(false)
    }catch(e){if(active.current&&seq===request.current){setLoading(false);setError(e instanceof Error?e.message:'Listening position is unavailable.')}}
  }
  function snapshot():LocalBookmark|null{
    if(!ready.current||!current.current||!audio.current||blocked.current)return null
    return {fileId:current.current.id,positionSeconds:Math.min(604800,Math.max(0,Math.floor(audio.current.currentTime||0))),revision:revision.current}
  }
  async function save(){
    const value=snapshot()
    if(!value)return
    localWrite(value)
    if(saving.current||last.current?.fileId===value.fileId&&last.current.positionSeconds===value.positionSeconds)return
    saving.current=true
    try{
      const {progress}=await latestClient.current.save(value.fileId,value.positionSeconds,value.revision)
      if(!active.current)return
      revision.current=progress.revision;last.current=progress
      const currentValue=snapshot()
      if(currentValue)localWrite({...currentValue,revision:progress.revision})
      else localClear()
      setSaved('Listening position saved.')
    }catch(e){
      if(!active.current)return
      if(e instanceof BookstoreRequestError&&e.status===409){blocked.current=true;localClear();setConflict(true);setSaved('')}
      else if(e instanceof BookstoreRequestError&&(e.status===401||e.status===403)){blocked.current=true;audio.current?.pause();setSrc('');localClear();setError('Audiobook access is unavailable.');setSaved('')}
      else setSaved('Position saved on this device. Will retry when connected.')
    }finally{saving.current=false}
  }
  useEffect(()=>{
    active.current=true;void restore()
    const interval=setInterval(()=>void save(),15000)
    const hide=()=>{const value=snapshot();if(value)localWrite(value);void save()}
    window.addEventListener('pagehide',hide)
    return()=>{const value=snapshot();if(value)localWrite(value);active.current=false;++request.current;clearRenewal();clearInterval(interval);window.removeEventListener('pagehide',hide)}
    // One player per edition and account; renewed session tokens are read from latestClient.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  },[edition.id,userId])
  async function select(chapter:BookFile){await save();if(active.current&&!blocked.current)await open(chapter,0)}
  const next=chapters[chapters.findIndex(f=>f.id===file?.id)+1]
  if(!chapters.length)return <p>This edition has no individual audio chapters.</p>
  return <div className="bs-player">
    <h3>Listen</h3>
    <label>Chapter<select value={file?.id||''} disabled={loading||conflict} onChange={e=>{const chapter=chapters.find(c=>c.id===e.target.value);if(chapter)void select(chapter)}}>{chapters.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
    {loading&&<p role="status">Opening audio…</p>}
    {error&&<p role="alert">{error} <button className="bs-secondary" onClick={()=>void restore()}>Retry</button></p>}
    {src&&<audio ref={audio} src={src} controls preload="metadata" aria-label="Audiobook audio player" onLoadedMetadata={()=>{if(!audio.current)return;audio.current.currentTime=Math.min(resume.current,Number.isFinite(audio.current.duration)?audio.current.duration:resume.current);audio.current.playbackRate=speed;ready.current=true;if(autoPlay.current)void audio.current.play().catch(()=>{});autoPlay.current=false}} onPlay={()=>{if(!refreshing.current&&current.current&&Date.now()>expiresAt.current-35000)void open(current.current,audio.current?.currentTime||0,true,true)}} onPause={()=>{if(!refreshing.current)void save()}} onSeeked={()=>void save()} onEnded={()=>{void save()}} onError={()=>{if(active.current&&!refreshing.current){ready.current=false;setError('Audio could not continue. Retry to restore your position.')}}}/>}
    {src&&<div className="bs-player-controls"><label>Speed<select value={speed} onChange={e=>{const value=Number(e.target.value);setSpeed(value);if(audio.current)audio.current.playbackRate=value}}>{[0.75,1,1.25,1.5,1.75,2].map(n=><option key={n} value={n}>{n}×</option>)}</select></label><button className="bs-secondary" disabled={!next||loading||conflict} onClick={()=>{if(next)void select(next)}}>Next chapter</button></div>}
    {conflict?<div role="alert"><p>Your listening position changed on another device.</p><button className="bs-secondary" onClick={()=>void restore()}>Resume saved position</button></div>:saved?<small role="status">{saved}</small>:null}
  </div>
}
