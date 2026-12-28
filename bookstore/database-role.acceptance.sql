-- Run within the isolated, rollback-only bookstore test.
-- The Storage metadata record below is a synthetic object, not a real upload.
insert into public.aca_book_titles(id,slug,title)
values('00000000-0000-4000-8000-000000000010','fixture-roles','Fixture roles');
insert into public.aca_book_editions(id,title_id,format)
values('00000000-0000-4000-8000-000000000011','00000000-0000-4000-8000-000000000010','audiobook');
insert into storage.objects(bucket_id,name,metadata)
values('aca-bookstore-files','00000000-0000-4000-8000-000000000011/00000000-0000-4000-8000-000000000012.mp3','{"size":4096,"mimetype":"audio/mpeg"}');
set local role service_role;
do $$
declare
  b uuid:='00000000-0000-4000-8000-000000000001';
  e uuid:='00000000-0000-4000-8000-000000000011';
  f uuid:='00000000-0000-4000-8000-000000000012';
  o uuid:='00000000-0000-4000-8000-000000000013';
  r jsonb;
begin
  r:=public.aca_register_book_draft_file(e,f,'Chapter 1','audio/mpeg',4096,1);
  if r->>'status' is distinct from 'saved' then raise exception 'Service role storage registration failed: %',r; end if;
  r:=public.aca_register_book_draft_file(e,f,'Chapter 1','audio/mpeg',4096,1);
  if r->>'status' is distinct from 'saved' then raise exception 'Registration not repeatable: %',r; end if;
  r:=public.aca_register_book_draft_file(e,f,'Different chapter','audio/mpeg',4096,1);
  if r->>'status' is distinct from 'denied' then raise exception 'Registered metadata changed: %',r; end if;
  insert into public.aca_book_orders(id,user_id,edition_id,buyer_email,amount,currency,price_id,livemode,stripe_session_id)
  values(o,b,e,'fixture-role@example.invalid',100,'usd','fixture',false,'fixture-role-session');
  if not public.aca_fulfill_book_order(o,'fixture-role-session','fixture-role-intent',100,'usd',false) then
    raise exception 'Service role fulfillment failed';
  end if;
  r:=public.aca_save_book_progress(b,e,false,f,12,0);
  if r->>'status' is distinct from 'saved' then raise exception 'Service role bookmark failed: %',r; end if;
end $$;
reset role;
set local role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',true);
do $$begin
  if exists(select 1 from public.aca_book_orders) or exists(select 1 from public.aca_book_access) then
    raise exception 'Another account accessed bookstore entitlement';
  end if;
  if exists(select 1 from storage.objects) then raise exception 'Private storage metadata exposed'; end if;
  if has_function_privilege(current_user,'public.aca_register_book_draft_file(uuid,uuid,text,text,bigint,integer)','EXECUTE')
    or has_function_privilege(current_user,'public.aca_save_book_progress(uuid,uuid,boolean,uuid,integer,integer)','EXECUTE') then
    raise exception 'Reader has privileged RPC access';
  end if;
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',true);
do $$begin
  if (select count(*) from public.aca_book_orders)<>1 or (select count(*) from public.aca_book_access)<>1 then
    raise exception 'Owner cannot read their own payment and access rows';
  end if;
end $$;
reset role;
