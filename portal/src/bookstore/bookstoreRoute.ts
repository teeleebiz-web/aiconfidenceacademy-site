export const bookstoreReturnKey='aca.bookstore-return.v1'
export function isBookstoreEntry(url:URL,storage:Pick<Storage,'getItem'>,now=Date.now()){
  if(!/^\/learn\/?$/.test(url.pathname))return false
  if(url.searchParams.get('view')==='bookstore')return true
  if(url.searchParams.has('view')||url.searchParams.has('course')||url.searchParams.has('review'))return false
  if(!(url.searchParams.has('code')||/(?:^#|&)(?:access_token|error|error_code)=/.test(url.hash)))return false
  try{const expiry=Number(storage.getItem(bookstoreReturnKey));return expiry>now&&expiry<=now+3600000}catch{return false}
}
