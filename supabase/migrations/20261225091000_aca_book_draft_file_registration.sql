-- Owner-only server route calls this function after a signed private upload.
-- No pricing or publication changes are performed.
begin;
create function public.aca_register_book_draft_file(
  p_edition_id uuid,p_file_id uuid,p_display_name text,p_mime_type text,p_size_bytes bigint,p_position integer
) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare
  edition public.aca_book_editions;
  registered public.aca_book_files;
  object_metadata jsonb;
  extension text;
  path text;
begin
  if p_edition_id is null or p_file_id is null or p_display_name is null
    or length(btrim(p_display_name)) not between 1 and 200 or p_display_name ~ '[[:cntrl:]]'
    or p_size_bytes is null or p_size_bytes not between 1 and 52428800
    or p_position is null or p_position not between 0 and 10000 then
    return jsonb_build_object('status','denied');
  end if;
  select * into edition from public.aca_book_editions where id=p_edition_id for update;
  if not found or edition.status<>'draft' then return jsonb_build_object('status','denied'); end if;
  extension := case p_mime_type
    when 'application/pdf' then 'pdf' when 'application/epub+zip' then 'epub'
    when 'audio/mpeg' then 'mp3' when 'application/zip' then 'zip' end;
  if extension is null or
    (edition.format='ebook' and p_mime_type not in ('application/pdf','application/epub+zip')) or
    (edition.format='audiobook' and p_mime_type not in ('audio/mpeg','application/zip')) then
    return jsonb_build_object('status','denied');
  end if;
  path := p_edition_id::text||'/'||p_file_id::text||'.'||extension;
  select metadata into object_metadata from storage.objects where bucket_id='aca-bookstore-files' and name=path;
  if not found or object_metadata->>'size' is distinct from p_size_bytes::text
    or object_metadata->>'mimetype' is distinct from p_mime_type then
    return jsonb_build_object('status','not_ready');
  end if;
  select * into registered from public.aca_book_files where id=p_file_id;
  if found then
    if registered.edition_id<>p_edition_id or registered.object_path<>path or
      registered.mime_type<>p_mime_type or registered.display_name<>btrim(p_display_name) or
      registered.size_bytes<>p_size_bytes or registered.position<>p_position then
      return jsonb_build_object('status','denied');
    end if;
  else
    insert into public.aca_book_files(id,edition_id,object_path,display_name,mime_type,size_bytes,position)
    values(p_file_id,p_edition_id,path,btrim(p_display_name),p_mime_type,p_size_bytes,p_position)
    on conflict(id) do nothing returning * into registered;
    if not found then return jsonb_build_object('status','denied'); end if;
  end if;
  return jsonb_build_object('status','saved','file',jsonb_build_object(
    'id',registered.id,'editionId',registered.edition_id,'name',registered.display_name,
    'mimeType',registered.mime_type,'sizeBytes',registered.size_bytes,'position',registered.position));
end;
$$;
revoke all on function public.aca_register_book_draft_file(uuid,uuid,text,text,bigint,integer) from public,anon,authenticated;
grant execute on function public.aca_register_book_draft_file(uuid,uuid,text,text,bigint,integer) to service_role;
commit;
