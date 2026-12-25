begin;
alter table public.aca_book_email_outbox
 drop constraint aca_book_email_outbox_status_check,
 add constraint aca_book_email_outbox_status_check check(status in ('pending','sending','sent','cancelled','needs_review')),
 add column delivery_attempts integer not null default 0,
 add column first_attempt_at timestamptz,
 add column next_attempt_at timestamptz not null default now(),
 add column lease_id uuid,
 add column lease_until timestamptz;
create index aca_book_email_pending_idx on public.aca_book_email_outbox(next_attempt_at) where status in ('pending','sending');

-- Serialize changes to an entitlement across distinct orders for the same book.
create or replace function public.aca_fulfill_book_order(p_order_id uuid, p_session_id text, p_payment_intent_id text,
 p_amount integer, p_currency text, p_livemode boolean) returns boolean
language plpgsql security invoker set search_path = '' as $$
declare o public.aca_book_orders;
begin
 select * into o from public.aca_book_orders where id=p_order_id;
 if not found then raise exception 'Book payment does not match the order'; end if;
 perform pg_advisory_xact_lock(hashtextextended(o.user_id::text||':'||o.edition_id::text||':'||o.livemode::text,0));
 select * into o from public.aca_book_orders where id=p_order_id for update;
 if o.stripe_session_id is distinct from p_session_id or o.amount <> p_amount
  or o.currency <> p_currency or o.livemode <> p_livemode or p_payment_intent_id is null then
  raise exception 'Book payment does not match the order';
 end if;
 if o.status in ('paid','refunded') then return false; end if;
 update public.aca_book_orders set status='paid',paid_at=now(),stripe_payment_intent_id=p_payment_intent_id where id=o.id;
 insert into public.aca_book_access(user_id,edition_id,livemode,order_id,status)
 values(o.user_id,o.edition_id,o.livemode,o.id,'active')
 on conflict(user_id,edition_id,livemode) do update set order_id=excluded.order_id,status='active';
 insert into public.aca_book_email_outbox(order_id,recipient) values(o.id,o.buyer_email) on conflict(order_id) do nothing;
 return true;
end $$;

create function public.aca_refund_book_order(p_order_id uuid,p_intent text,p_amount integer,p_currency text,p_livemode boolean)
returns boolean language plpgsql security invoker set search_path='' as $$
declare o public.aca_book_orders; replacement uuid;
begin
 select * into o from public.aca_book_orders where id=p_order_id;
 if not found then return false; end if;
 perform pg_advisory_xact_lock(hashtextextended(o.user_id::text||':'||o.edition_id::text||':'||o.livemode::text,0));
 select * into o from public.aca_book_orders where id=p_order_id for update;
 if p_intent is null or o.amount<>p_amount or o.currency<>p_currency or o.livemode<>p_livemode
  or (o.stripe_payment_intent_id is not null and o.stripe_payment_intent_id<>p_intent) then
  raise exception 'Book refund does not match the order';
 end if;
 if o.status='refunded' then return false; end if;
 update public.aca_book_orders set status='refunded',stripe_payment_intent_id=p_intent where id=o.id;
 select id into replacement from public.aca_book_orders where user_id=o.user_id and edition_id=o.edition_id
  and livemode=o.livemode and status='paid' order by paid_at desc,id desc limit 1;
 update public.aca_book_access set order_id=coalesce(replacement,o.id),status=case when replacement is null then 'revoked' else 'active' end
 where user_id=o.user_id and edition_id=o.edition_id and livemode=o.livemode and order_id=o.id;
 update public.aca_book_email_outbox set status='cancelled',lease_id=null,lease_until=null
 where order_id=o.id and status in ('pending','sending','needs_review');
 return true;
end $$;

create function public.aca_claim_book_email(p_livemode boolean) returns jsonb
language plpgsql security invoker set search_path='' as $$
declare item public.aca_book_email_outbox; lease uuid:=gen_random_uuid();
begin
 -- Do not automatically resend beyond the provider's idempotency window.
 update public.aca_book_email_outbox e set status='needs_review',lease_id=null,lease_until=null
 from public.aca_book_orders o where e.order_id=o.id and o.livemode=p_livemode
 and e.status in ('pending','sending') and e.first_attempt_at<now()-interval '23 hours'
 and (e.lease_until is null or e.lease_until<now());
 select e.* into item from public.aca_book_email_outbox e join public.aca_book_orders o on o.id=e.order_id
 where o.livemode=p_livemode and o.status='paid' and e.next_attempt_at<=now()
 and (e.status='pending' or (e.status='sending' and e.lease_until<now()))
 order by e.created_at,e.id limit 1 for update of e skip locked;
 if not found then return null; end if;
 update public.aca_book_email_outbox set status='sending',lease_id=lease,lease_until=now()+interval '5 minutes',
  first_attempt_at=coalesce(first_attempt_at,now()),delivery_attempts=delivery_attempts+1 where id=item.id;
 return jsonb_build_object('id',item.id,'leaseId',lease,'recipient',item.recipient,'orderId',item.order_id);
end $$;

create function public.aca_finish_book_email(p_id uuid,p_lease uuid,p_provider_id text) returns boolean
language plpgsql security invoker set search_path='' as $$
begin
 update public.aca_book_email_outbox
 set status=case when p_provider_id is null then 'pending' else 'sent' end,
 provider_message_id=p_provider_id,lease_id=null,lease_until=null,
 next_attempt_at=now()+interval '15 minutes'
 where id=p_id and status='sending' and lease_id=p_lease;
 return found;
end $$;
revoke all on function public.aca_refund_book_order(uuid,text,integer,text,boolean),public.aca_claim_book_email(boolean),public.aca_finish_book_email(uuid,uuid,text) from public,anon,authenticated;
grant execute on function public.aca_refund_book_order(uuid,text,integer,text,boolean),public.aca_claim_book_email(boolean),public.aca_finish_book_email(uuid,uuid,text) to service_role;
create function public.aca_lookup_book_access(p_email text,p_livemode boolean) returns jsonb
language sql security invoker set search_path='' as $$
 select coalesce(jsonb_agg(to_jsonb(x) order by x.created_at desc),'[]'::jsonb)
 from (select o.id,o.status,o.created_at,o.paid_at,e.format,t.title,
   case when a.status='active' and entitlement.status='paid' then 'active' when a.status is not null then 'revoked' else 'not_granted' end as access_status,
   (a.order_id=o.id and o.status='paid' and a.status='active') as access_from_this_order,
   coalesce(m.status,'not_queued') as delivery_status,coalesce(m.delivery_attempts,0) as delivery_attempts
   from public.aca_book_orders o join public.aca_book_editions e on e.id=o.edition_id
   join public.aca_book_titles t on t.id=e.title_id
   left join public.aca_book_access a on a.user_id=o.user_id and a.edition_id=o.edition_id and a.livemode=o.livemode
   left join public.aca_book_orders entitlement on entitlement.id=a.order_id and entitlement.user_id=o.user_id and entitlement.edition_id=o.edition_id and entitlement.livemode=o.livemode
   left join public.aca_book_email_outbox m on m.order_id=o.id
   where lower(o.buyer_email)=lower(p_email) and o.livemode=p_livemode
   order by o.created_at desc limit 50) x
$$;
revoke all on function public.aca_lookup_book_access(text,boolean) from public,anon,authenticated;
grant execute on function public.aca_lookup_book_access(text,boolean) to service_role;
commit;
