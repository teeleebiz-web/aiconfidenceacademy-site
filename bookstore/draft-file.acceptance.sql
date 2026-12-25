-- Run after the draft-file migration inside a transaction and roll back.
-- No real Storage object is created, modified, or removed by this test.
do $$
declare
  fixture_title uuid := gen_random_uuid();
  fixture_edition uuid := gen_random_uuid();
  fixture_file uuid := gen_random_uuid();
  r jsonb;
begin
  if has_function_privilege('anon','public.aca_register_book_draft_file(uuid,uuid,text,text,bigint,integer)','EXECUTE')
    or has_function_privilege('authenticated','public.aca_register_book_draft_file(uuid,uuid,text,text,bigint,integer)','EXECUTE')
    or not has_function_privilege('service_role','public.aca_register_book_draft_file(uuid,uuid,text,text,bigint,integer)','EXECUTE') then
    raise exception 'Draft file registration permissions incorrect';
  end if;
  insert into public.aca_book_titles(id,slug,title) values(fixture_title,'test-'||fixture_title,'Temporary draft file fixture');
  insert into public.aca_book_editions(id,title_id,format) values(fixture_edition,fixture_title,'audiobook');
  r := public.aca_register_book_draft_file(fixture_edition,fixture_file,'Chapter 1','audio/mpeg',4096,1);
  if r->>'status' is distinct from 'not_ready' then raise exception 'Missing upload accepted'; end if;
  r := public.aca_register_book_draft_file(fixture_edition,fixture_file,'Chapter 1','application/pdf',4096,1);
  if r->>'status' is distinct from 'denied' then raise exception 'Wrong edition format accepted'; end if;
  r := public.aca_register_book_draft_file(fixture_edition,fixture_file,'Chapter 1','audio/mpeg',52428801,1);
  if r->>'status' is distinct from 'denied' then raise exception 'Oversized upload accepted'; end if;
  update public.aca_book_editions set status='retired' where id=fixture_edition;
  r := public.aca_register_book_draft_file(fixture_edition,fixture_file,'Chapter 1','audio/mpeg',4096,1);
  if r->>'status' is distinct from 'denied' then raise exception 'Non-draft edit allowed'; end if;
  if exists(select 1 from public.aca_book_files where id=fixture_file) then raise exception 'Unexpected delivery file'; end if;
end;
$$;
