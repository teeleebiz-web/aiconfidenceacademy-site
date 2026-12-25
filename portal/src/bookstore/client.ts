export type BookFile = {id:string;name:string;mimeType:string;sizeBytes:number;position:number;playable:boolean}
export type Edition = {id:string;format:'ebook'|'audiobook';version:string;title:{id:string;slug:string;name:string;author:string};files:BookFile[]}
export type Bookmark = {fileId:string;positionSeconds:number;revision:number;updatedAt:string}
export type DraftEdition = {id:string;format:'ebook'|'audiobook';status:string;version:string;files:{id:string;display_name:string;mime_type:string;size_bytes:number;position:number}[]}
export type DraftTitle = {id:string;slug:string;title:string;author:string;editions:DraftEdition[]}
export type FileInput = {editionId:string;name:string;mimeType:string;sizeBytes:number;position:number}
export type RecoveryOrder={id:string;status:string;created_at:string;paid_at:string|null;format:'ebook'|'audiobook';title:string;access_status:string;access_from_this_order:boolean|null;delivery_status:string;delivery_attempts:number}
export type PreparedUpload = {fileId:string;editionId:string;path:string;token:string;expiresIn:number;maxFileBytes:number}
export class BookstoreRequestError extends Error {
  constructor(public status:number,message:string){super(message)}
}
export const bookstoreOrigin=()=>import.meta.env.VITE_ACA_BACKEND_ORIGIN??(window.location.hostname.endsWith('.vercel.app')?window.location.origin:'https://checkout.aiconfidenceacademy.org')
export function bookstoreClient(token:string, origin=bookstoreOrigin()) {
  async function request<T>(route:string,input?:object,signal?:AbortSignal):Promise<T>{
    const response=await fetch(origin+'/api/bookstore/'+route,{method:input?'POST':'GET',headers:{...(token?{Authorization:'Bearer '+token}:{}),...(input?{'Content-Type':'application/json'}:{})},body:input?JSON.stringify(input):undefined,cache:'no-store',signal})
    if(!response.ok) {
      const body=await response.json().catch(()=>({}))
      throw new BookstoreRequestError(response.status,typeof body.error==='string'?body.error:'The bookstore request could not be completed.')
    }
    return response.json()
  }
  return {
    status:()=>request<{salesEnabled:boolean}>('status'),
    library:(after?:string,signal?:AbortSignal)=>request<{editions:Edition[];nextCursor:string|null}>('library'+(after?'?after='+encodeURIComponent(after):''),undefined,signal),
    playback:(fileId:string)=>request<{url:string;expiresIn:number;fileId:string;editionId:string}>('playback',{fileId}),
    download:(fileId:string)=>request<{url:string}>('download',{fileId}),
    progress:(editionId:string)=>request<{progress:Bookmark|null}>('progress?editionId='+encodeURIComponent(editionId)),
    save:(fileId:string,positionSeconds:number,expectedRevision:number)=>request<{progress:Bookmark}>('progress',{fileId,positionSeconds,expectedRevision}),
    recovery:(email:string)=>request<{orders:RecoveryOrder[]}>('access-recovery',{email}),
    catalog:(signal?:AbortSignal)=>request<{titles:DraftTitle[]}>('draft-catalog',undefined,signal),
    prepare:(input:FileInput)=>request<PreparedUpload>('draft-upload',input),
    register:(input:FileInput&{fileId:string})=>request<{file:unknown}>('draft-register',input),
  }
}
export type BookstoreClient=ReturnType<typeof bookstoreClient>
export function fileMime(name:string,format:DraftEdition['format']){
  const ext=name.split('.').pop()?.toLowerCase()
  return format==='ebook'?({pdf:'application/pdf',epub:'application/epub+zip'} as Record<string,string>)[ext||'']:({mp3:'audio/mpeg',zip:'application/zip'} as Record<string,string>)[ext||'']
}
export function orderedFiles<T extends {position:number}>(files:T[]){return [...files].sort((a,b)=>a.position-b.position)}
export const editionLabel=(format:Edition['format'])=>format==='audiobook'?'Audiobook':'Ebook'
