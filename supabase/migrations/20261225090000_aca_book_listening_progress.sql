-- ACA bookstore only. Apply in the target environment before deploying progress endpoints.
begin;
create table public.aca_book_progress (
  user_id uuid not null references auth.users(id),
  edition_id uuid not null references public.aca_book_editions(id),
  livemode boolean not null,
  file_id uuid not null references public.aca_book_files(id),
  position_seconds integer not null check (position_seconds between 0 and 604800),
  revision integer not null check (revision > 0),
  updated_at timestamptz not null default now(),
  primary key (user_id,edition_id,livemode)
);
create index aca_book_progress_file_idx on public.aca_book_progress(file_id);
create index aca_book_progress_edition_idx on public.aca_book_progress(edition_id);
alter table public.aca_book_progress enable row level security;
revoke all on public.aca_book_progress from public, anon, authenticated;
grant select,insert,update on public.aca_book_progress to service_role;

-- Match the current revision so a stale tab/device cannot overwrite a newer bookmark.
-- Access, edition, chapter and environment are checked again in the transaction.
create function public.aca_save_book_progress(
  p_user_id uuid,p_edition_id uuid,p_livemode boolean,p_file_id uuid,
  p_position_seconds integer,p_expected_revision integer
) returns jsonb
language plpgsql security invoker set search_path = '' as $$
declare saved public.aca_book_progress;
begin
  if p_position_seconds is null or p_position_seconds not between 0 and 604800
     or p_expected_revision is null or p_expected_revision < 0 or p_expected_revision >= 2147483647 then
    return jsonb_build_object('status','denied');
  end if;
  perform 1
  from public.aca_book_access a
  join public.aca_book_orders o on o.id=a.order_id and o.user_id=a.user_id
    and o.edition_id=a.edition_id and o.livemode=a.livemode
  join public.aca_book_editions e on e.id=a.edition_id
  join public.aca_book_files f on f.edition_id=e.id
  where a.user_id=p_user_id and a.edition_id=p_edition_id and a.livemode=p_livemode
    and a.status='active' and o.status='paid' and e.format='audiobook'
    and f.id=p_file_id and f.mime_type='audio/mpeg'
  for share of a,o,e,f;
  if not found then return jsonb_build_object('status','denied'); end if;
  if p_expected_revision=0 then
    insert into public.aca_book_progress(user_id,edition_id,livemode,file_id,position_seconds,revision)
    values(p_user_id,p_edition_id,p_livemode,p_file_id,p_position_seconds,1)
    on conflict (user_id,edition_id,livemode) do nothing returning * into saved;
  else
    update public.aca_book_progress
    set file_id=p_file_id,position_seconds=p_position_seconds,revision=revision+1,updated_at=clock_timestamp()
    where user_id=p_user_id and edition_id=p_edition_id and livemode=p_livemode and revision=p_expected_revision
    returning * into saved;
  end if;
  if not found then return jsonb_build_object('status','conflict'); end if;
  return jsonb_build_object('status','saved','progress',jsonb_build_object(
    'file_id',saved.file_id,'position_seconds',saved.position_seconds,'revision',saved.revision,'updated_at',saved.updated_at));
end;
$$;
revoke all on function public.aca_save_book_progress(uuid,uuid,boolean,uuid,integer,integer) from public,anon,authenticated;
grant execute on function public.aca_save_book_progress(uuid,uuid,boolean,uuid,integer,integer) to service_role;
commit;
