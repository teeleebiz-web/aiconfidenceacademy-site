import { randomUUID } from 'node:crypto'
import { BookstoreError } from './service.mjs'

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const typeExtensions = {'application/pdf':'pdf','application/epub+zip':'epub','audio/mpeg':'mp3','application/zip':'zip'}
const types = {ebook:['application/pdf','application/epub+zip'],audiobook:['audio/mpeg','application/zip']}
const bucket = 'aca-bookstore-files'
const maxFileBytes = 52428800
function checked(value) {
  if (value.error) throw new BookstoreError(503,'Draft file management is temporarily unavailable.')
  return value.data
}
export async function requireBookOwner(config, authorization) {
  const token = /^Bearer (\S+)$/i.exec(authorization || '')?.[1]
  if (!token || typeof config.reviewerCheck !== 'function' || await config.reviewerCheck(token) !== true) {
    throw new BookstoreError(403,'Academy owner access is required.')
  }
}
export async function draftCatalog(config) {
  const titles = checked(await config.db.from('aca_book_titles')
    .select('id,slug,title,author,editions:aca_book_editions(id,format,status,version,files:aca_book_files(id,display_name,mime_type,size_bytes,position))')
    .order('title',{ascending:true}).limit(100))
  return {titles}
}
function validateFile(input, register = false) {
  const {editionId, fileId, mimeType, sizeBytes, position} = input || {}
  const name = typeof input?.name === 'string' ? input.name.trim() : ''
  if (!UUID.test(editionId || '') || (register && !UUID.test(fileId || '')) ||
      !Object.hasOwn(typeExtensions,mimeType) || !Number.isInteger(sizeBytes) || sizeBytes < 1 || sizeBytes > maxFileBytes ||
      !name || name.length > 200 || /[\x00-\x1f\x7f]/.test(name) ||
      !Number.isInteger(position) || position < 0 || position > 10000) {
    throw new BookstoreError(400,'Choose a valid draft file within the current size limit.')
  }
  return {editionId,fileId,mimeType,sizeBytes,position,name}
}
async function draftEdition(config, editionId) {
  const edition = checked(await config.db.from('aca_book_editions').select('id,format,status').eq('id',editionId).maybeSingle())
  if (edition?.status !== 'draft') throw new BookstoreError(409,'Only draft editions may receive files.')
  return edition
}
export async function prepareDraftUpload(config, input) {
  const file = validateFile(input)
  const edition = await draftEdition(config,file.editionId)
  if (!types[edition.format]?.includes(file.mimeType)) throw new BookstoreError(400,'Choose a file for the selected edition format.')
  const fileId = randomUUID()
  const path = `${edition.id}/${fileId}.${typeExtensions[file.mimeType]}`
  const upload = checked(await config.db.storage.from(bucket).createSignedUploadUrl(path,{upsert:false}))
  if (!upload?.token) throw new BookstoreError(503,'Upload could not be prepared.')
  return {fileId,editionId:edition.id,path,token:upload.token,expiresIn:7200,maxFileBytes}
}
export async function registerDraftUpload(config, input) {
  const file = validateFile(input,true)
  const result = checked(await config.db.rpc('aca_register_book_draft_file',{
    p_edition_id:file.editionId,p_file_id:file.fileId,p_display_name:file.name,
    p_mime_type:file.mimeType,p_size_bytes:file.sizeBytes,p_position:file.position,
  }))
  if (result?.status === 'not_ready') throw new BookstoreError(409,'Upload the complete file before registering it.')
  if (result?.status === 'denied') throw new BookstoreError(409,'Only matching files for draft editions may be registered.')
  if (result?.status !== 'saved') throw new BookstoreError(503,'File could not be registered.')
  return {file:result.file}
}
