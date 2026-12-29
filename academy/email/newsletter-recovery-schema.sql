-- Additive recovery metadata; existing newsletter history and permissions are retained.
-- Install before deploying the compatible dispatcher. No category or edition is changed here.
alter table public.aca_newsletter_editions
  add column attempt_count integer not null default 0 check(attempt_count>=0),
  add column next_retry_at timestamptz,
  add column skip_reason text,
  drop constraint aca_newsletter_editions_status_check,
  drop constraint aca_newsletter_editions_dispatch_state_check,
  add constraint aca_newsletter_editions_status_check check(status in ('draft','approved','sent','retired','skipped','completed')),
  add constraint aca_newsletter_editions_dispatch_state_check check(dispatch_state in ('pending','creating','ready','sending','submitted','needs_review','retired','skipped','completed')),
  add constraint aca_newsletter_editions_skip_check check(
    (status='skipped' and dispatch_state='skipped' and submitted_at is null and skip_reason is not null and length(btrim(skip_reason))>0)
    or (status<>'skipped' and dispatch_state<>'skipped' and skip_reason is null)
  ),
  add constraint aca_newsletter_editions_completion_check check(
    (status='completed' and dispatch_state='completed' and submitted_at is null)
    or (status<>'completed' and dispatch_state<>'completed')
  );
alter table public.aca_newsletter_interest_editions
  add column attempt_count integer not null default 0 check(attempt_count>=0),
  add column next_retry_at timestamptz,
  add column skip_reason text,
  drop constraint aca_newsletter_interest_editions_status_check,
  drop constraint aca_newsletter_interest_editions_dispatch_state_check,
  add constraint aca_newsletter_interest_editions_status_check check(status in ('draft','approved','sent','retired','skipped')),
  add constraint aca_newsletter_interest_editions_dispatch_state_check check(dispatch_state in ('pending','creating','ready','sending','submitted','needs_review','retired','skipped')),
  add constraint aca_newsletter_interest_editions_skip_check check(
    (status='skipped' and dispatch_state='skipped' and submitted_at is null and skip_reason is not null and length(btrim(skip_reason))>0)
    or (status<>'skipped' and dispatch_state<>'skipped' and skip_reason is null)
  );
