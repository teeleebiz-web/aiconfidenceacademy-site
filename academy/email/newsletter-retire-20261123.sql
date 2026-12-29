-- Authorized one-time data correction. Run only after deployment and schema installation,
-- and direct provider verification that this exact broadcast is a draft with no sent recipients.
-- Parent and its sole category are retired atomically; original contents, link and warning retained.
do $retire$
declare
  p public.aca_newsletter_editions%rowtype;
  c public.aca_newsletter_interest_editions%rowtype;
  t timestamptz := clock_timestamp();
  reason constant text := 'Expired November 2026 edition; provider confirmed draft with no sent recipients; owner authorized retirement without sending.';
begin
  select * into strict p from public.aca_newsletter_editions where week='2026-11-23' for update;
  select * into strict c from public.aca_newsletter_interest_editions where week='2026-11-23:Books & Resources' for update;
  if c.parent_week is distinct from p.week or c.category is distinct from 'Books & Resources'
      or c.broadcast_id is distinct from 'c67951d9-ad97-4c8e-8653-cfa8b624a74a'::uuid
      or p.broadcast_id is not null or p.submitted_at is not null or c.submitted_at is not null
      or c.items is distinct from p.items
      or p.items is distinct from '[{"id":"book:when-ai-says-it-is-done","kind":"book","title":"When AI Says It Is Done","url":"https://aiconfidenceacademy.org/library/when-ai-says-it-is-done/"}]'::jsonb
      or (select count(*) from public.aca_newsletter_interest_editions where parent_week=p.week)<>1 then
    raise exception 'Newsletter identity, delivery evidence or category membership changed; no retirement performed';
  end if;
  if p.status='retired' and p.dispatch_state='retired' and c.status='retired' and c.dispatch_state='retired'
      and p.retired_at=c.retired_at and p.retirement_reason=reason and c.retirement_reason=reason then
    return;
  end if;
  if p.status<>'draft' or p.dispatch_state<>'pending' or c.status<>'approved' or c.dispatch_state<>'sending'
      or c.last_error is distinct from 'Delivery needs reconciliation with the recorded broadcast'
      or p.retired_at is not null or c.retired_at is not null then
    raise exception 'Newsletter dispatch state changed; review before retirement';
  end if;
  update public.aca_newsletter_interest_editions
    set status='retired', dispatch_state='retired', retired_at=t, retirement_reason=reason, updated_at=t
    where week=c.week;
  update public.aca_newsletter_editions
    set status='retired', dispatch_state='retired', retired_at=t, retirement_reason=reason, updated_at=t
    where week=p.week;
end
$retire$;
