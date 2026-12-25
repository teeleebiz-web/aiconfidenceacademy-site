-- Run after migration in an isolated transaction and roll back.
do $$
declare
 buyer uuid; t uuid:=gen_random_uuid(); e uuid:=gen_random_uuid();
 o1 uuid:=gen_random_uuid(); o2 uuid:=gen_random_uuid(); o3 uuid:=gen_random_uuid();
 email text:='fixture-'||gen_random_uuid()||'@example.invalid'; item jsonb; lookup jsonb;
begin
 select id into buyer from auth.users limit 1;
 if buyer is null then raise exception 'Fixture requires an account'; end if;
 if has_function_privilege('anon','public.aca_claim_book_email(boolean)','EXECUTE')
  or has_function_privilege('authenticated','public.aca_lookup_book_access(text,boolean)','EXECUTE')
  or not has_function_privilege('service_role','public.aca_refund_book_order(uuid,text,integer,text,boolean)','EXECUTE') then
    raise exception 'Incorrect worker permissions';
 end if;
 insert into public.aca_book_titles(id,slug,title) values(t,'fixture-'||t,'Temporary delivery fixture');
 insert into public.aca_book_editions(id,title_id,format) values(e,t,'ebook');
 insert into public.aca_book_orders(id,user_id,edition_id,buyer_email,amount,currency,price_id,livemode,stripe_session_id)
 values(o1,buyer,e,email,100,'usd','fixture',false,'fixture-session-'||o1),
       (o2,buyer,e,email,100,'usd','fixture',false,'fixture-session-'||o2),
       (o3,buyer,e,email,100,'usd','fixture',false,'fixture-session-'||o3);
 if not public.aca_fulfill_book_order(o1,'fixture-session-'||o1,'fixture-intent-'||o1,100,'usd',false) then raise exception 'Fulfillment failed';end if;
 if public.aca_fulfill_book_order(o1,'fixture-session-'||o1,'fixture-intent-'||o1,100,'usd',false) then raise exception 'Duplicate fulfillment';end if;
 item:=public.aca_claim_book_email(false);
 if item->>'orderId' is distinct from o1::text or public.aca_claim_book_email(false) is not null then raise exception 'Claim is not exclusive';end if;
 if public.aca_finish_book_email((item->>'id')::uuid,gen_random_uuid(),'fixture-provider') then raise exception 'Incorrect lease succeeded';end if;
 if not public.aca_finish_book_email((item->>'id')::uuid,(item->>'leaseId')::uuid,'fixture-provider') then raise exception 'Email completion failed';end if;
 if not public.aca_fulfill_book_order(o2,'fixture-session-'||o2,'fixture-intent-'||o2,100,'usd',false) then raise exception 'Second fulfillment failed';end if;
 if not public.aca_refund_book_order(o2,'fixture-intent-'||o2,100,'usd',false) then raise exception 'Refund failed';end if;
 if public.aca_refund_book_order(o2,'fixture-intent-'||o2,100,'usd',false) then raise exception 'Duplicate refund';end if;
 if not exists(select 1 from public.aca_book_access where user_id=buyer and edition_id=e and livemode=false and order_id=o1 and status='active') then raise exception 'Valid alternative purchase lost';end if;
 if not exists(select 1 from public.aca_book_email_outbox where order_id=o2 and status='cancelled') then raise exception 'Refunded delivery not cancelled';end if;
 if not public.aca_refund_book_order(o1,'fixture-intent-'||o1,100,'usd',false) then raise exception 'Final refund failed';end if;
 if not exists(select 1 from public.aca_book_access where user_id=buyer and edition_id=e and livemode=false and status='revoked') then raise exception 'Final access not revoked';end if;
 if not public.aca_refund_book_order(o3,'fixture-intent-'||o3,100,'usd',false) then raise exception 'Early refund failed';end if;
 if public.aca_fulfill_book_order(o3,'fixture-session-'||o3,'fixture-intent-'||o3,100,'usd',false) then raise exception 'Late fulfillment restored refunded order';end if;
 lookup:=public.aca_lookup_book_access(upper(email),false);
 if jsonb_array_length(lookup)<>3 or jsonb_array_length(public.aca_lookup_book_access(email,true))<>0 then raise exception 'Owner lookup is not isolated';end if;
 if exists(select 1 from jsonb_array_elements(lookup) x where x->>'status'<>'refunded' or x->>'access_status'<>'revoked') then raise exception 'Recovery status inaccurate';end if;
 raise notice 'ACA bookstore delivery/refund acceptance passed';
end $$;
