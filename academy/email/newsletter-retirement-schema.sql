-- Add a terminal, unsent retirement state. Deploy the reader change first.
-- No records are removed, no permissions are changed, and no edition is retired automatically.
alter table public.aca_newsletter_editions
  add column retired_at timestamptz,
  add column retirement_reason text,
  drop constraint aca_newsletter_editions_status_check,
  drop constraint aca_newsletter_editions_dispatch_state_check,
  add constraint aca_newsletter_editions_status_check check(status in ('draft','approved','sent','retired')),
  add constraint aca_newsletter_editions_dispatch_state_check check(dispatch_state in ('pending','creating','ready','sending','submitted','needs_review','retired')),
  add constraint aca_newsletter_editions_retirement_check check(
    (status='retired' and dispatch_state='retired' and submitted_at is null and retired_at is not null and retirement_reason is not null and length(btrim(retirement_reason))>0)
    or (status<>'retired' and dispatch_state<>'retired' and retired_at is null and retirement_reason is null)
  );

alter table public.aca_newsletter_interest_editions
  add column retired_at timestamptz,
  add column retirement_reason text,
  drop constraint aca_newsletter_interest_editions_status_check,
  drop constraint aca_newsletter_interest_editions_dispatch_state_check,
  add constraint aca_newsletter_interest_editions_status_check check(status in ('draft','approved','sent','retired')),
  add constraint aca_newsletter_interest_editions_dispatch_state_check check(dispatch_state in ('pending','creating','ready','sending','submitted','needs_review','retired')),
  add constraint aca_newsletter_interest_editions_retirement_check check(
    (status='retired' and dispatch_state='retired' and submitted_at is null and retired_at is not null and retirement_reason is not null and length(btrim(retirement_reason))>0)
    or (status<>'retired' and dispatch_state<>'retired' and retired_at is null and retirement_reason is null)
  );
