-- Run together with the listening-progress migration inside a disposable
-- transaction; roll back after these assertions. No real purchases are changed.
do $$
declare
  buyer uuid;
  fixture_title uuid := gen_random_uuid();
  fixture_edition uuid := gen_random_uuid();
  chapter_id uuid := gen_random_uuid();
  other_chapter uuid := gen_random_uuid();
  fixture_order uuid := gen_random_uuid();
  r jsonb;
begin
  select id into buyer from auth.users limit 1;
  if buyer is null then raise exception 'Fixture requires an account'; end if;
  if has_table_privilege('anon','public.aca_book_progress','SELECT')
     or has_table_privilege('authenticated','public.aca_book_progress','INSERT')
     or has_function_privilege('anon','public.aca_save_book_progress(uuid,uuid,boolean,uuid,integer,integer)','EXECUTE')
     or not has_function_privilege('service_role','public.aca_save_book_progress(uuid,uuid,boolean,uuid,integer,integer)','EXECUTE') then
     raise exception 'Progress permissions incorrect';
  end if;
  insert into public.aca_book_titles(id,slug,title) values(fixture_title,'test-'||fixture_title,'Temporary acceptance fixture');
  insert into public.aca_book_editions(id,title_id,format) values(fixture_edition,fixture_title,'audiobook');
  insert into public.aca_book_files(id,edition_id,object_path,display_name,mime_type,size_bytes,position) values
    (chapter_id,fixture_edition,'test/'||chapter_id,'Chapter 1','audio/mpeg',1,1),
    (other_chapter,fixture_edition,'test/'||other_chapter,'Chapter 2','audio/mpeg',1,2);
  insert into public.aca_book_orders(id,user_id,edition_id,buyer_email,amount,currency,price_id,livemode,status)
    values(fixture_order,buyer,fixture_edition,'fixture@example.invalid',1,'usd','fixture',false,'paid');
  insert into public.aca_book_access(user_id,edition_id,livemode,order_id,status)
    values(buyer,fixture_edition,false,fixture_order,'active');

  r := public.aca_save_book_progress(buyer,fixture_edition,false,chapter_id,120,0);
  if r->>'status' is distinct from 'saved' or r#>>'{progress,revision}' is distinct from '1' then
    raise exception 'First bookmark failed: %',r;
  end if;
  r := public.aca_save_book_progress(buyer,fixture_edition,false,other_chapter,15,1);
  if r#>>'{progress,file_id}' is distinct from other_chapter::text or r#>>'{progress,revision}' is distinct from '2' then
    raise exception 'Next chapter failed: %',r;
  end if;
  r := public.aca_save_book_progress(buyer,fixture_edition,false,chapter_id,130,1);
  if r->>'status' is distinct from 'conflict' then raise exception 'Stale bookmark overwritten'; end if;
  r := public.aca_save_book_progress(buyer,fixture_edition,true,chapter_id,10,0);
  if r->>'status' is distinct from 'denied' then raise exception 'Cross-environment bookmark allowed'; end if;
  r := public.aca_save_book_progress(gen_random_uuid(),fixture_edition,false,chapter_id,10,0);
  if r->>'status' is distinct from 'denied' then raise exception 'Other user bookmark allowed'; end if;
  r := public.aca_save_book_progress(buyer,fixture_edition,false,gen_random_uuid(),10,2);
  if r->>'status' is distinct from 'denied' then raise exception 'Unrelated chapter allowed'; end if;
  update public.aca_book_orders set status='refunded' where id=fixture_order;
  r := public.aca_save_book_progress(buyer,fixture_edition,false,chapter_id,10,2);
  if r->>'status' is distinct from 'denied' then raise exception 'Refunded bookmark allowed'; end if;
  if not exists(select 1 from public.aca_book_progress p where p.user_id=buyer
      and p.edition_id=fixture_edition and p.livemode=false and p.file_id=other_chapter and p.position_seconds=15 and p.revision=2) then
    raise exception 'Saved bookmark lost';
  end if;
end;
$$;
