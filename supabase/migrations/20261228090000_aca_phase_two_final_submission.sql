-- Phase Two administrative closeout. No curriculum, enrollment, pricing or access-window changes.
-- A saved Project Record is not a receipt; only verified private uploads can be submitted.
begin;
create table public.aca_phase_two_submissions (
 id uuid primary key default gen_random_uuid(),
 enrollment_id uuid not null references public.enrollments(id) on delete restrict,
 learner_id uuid not null references public.profiles(id) on delete restrict,
 revision integer not null check(revision>0),
 state text not null default 'draft' check(state in ('draft','submitted','revision_requested','credential_approved','not_approved')),
 project_version integer, project_title text,
 created_at timestamptz not null default now(), submitted_at timestamptz,
 reviewed_at timestamptz, reviewer_id uuid references auth.users(id) on delete restrict,
 rubric_reference text, review_note text, credential_id uuid unique,
 unique(enrollment_id,revision),
 check ((state='draft') = (submitted_at is null)),
 check ((state in ('revision_requested','credential_approved','not_approved')) = (reviewed_at is not null)),
 check ((state='credential_approved') = (credential_id is not null))
);
create table public.aca_phase_two_submission_files (
 id uuid primary key default gen_random_uuid(),
 submission_id uuid not null references public.aca_phase_two_submissions(id) on delete restrict,
 request_id uuid not null, filename text not null check(length(filename) between 1 and 180),
 byte_size bigint not null check(byte_size between 1 and 26214400),
 mime_type text not null check(mime_type in ('application/pdf','application/zip','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/png','image/jpeg','text/plain')),
 object_path text not null unique, discarded boolean not null default false,
 created_at timestamptz not null default now(),
 unique(submission_id,request_id)
);
alter table public.aca_phase_two_submissions enable row level security;
alter table public.aca_phase_two_submission_files enable row level security;
revoke all on public.aca_phase_two_submissions,public.aca_phase_two_submission_files from public,anon,authenticated;
grant select on public.aca_phase_two_submissions,public.aca_phase_two_submission_files to service_role;
create index aca_phase_two_submission_queue_idx on public.aca_phase_two_submissions(state,submitted_at,id);
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('aca-phase-two-submissions','aca-phase-two-submissions',false,26214400,
array['application/pdf','application/zip','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/png','image/jpeg','text/plain']);

create function private.aca_submission_identity() returns uuid language sql stable security definer set search_path='' as $$
 select case when coalesce(auth.jwt()->>'is_anonymous','false')<>'true' then auth.uid() else null end
$$;
revoke all on function private.aca_submission_identity() from public,anon,authenticated;

-- Only the original Phase Two enrollment is used; this never authorizes lesson access.
create function private.aca_submission_eligible(p_enrollment uuid,p_learner uuid,p_revision boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(
 select 1 from public.enrollments e
 join public.courses c on c.id=e.course_id
 join public.aca_phase_two_memberships m on m.enrollment_id=e.id and m.learner_id=e.learner_id and m.course_id=e.course_id
 join public.aca_phase_two_project_records pr on pr.enrollment_id=e.id and pr.learner_id=e.learner_id
 where e.id=p_enrollment and e.learner_id=p_learner
 and c.code='phase-two-ai-professional-builder' and c.status='published'
 and now()<private.aca_installment_access_deadline(e.id)
 and ( (p_revision and e.status in ('active','completed','expired'))
 or (not p_revision and e.status in ('active','completed')
 and pr.sections#>>'{capstone_integration_package,closeout_lesson_6_6,human_review_confirmed}'='true'
 and exists(select 1 from public.lessons l cross join lateral private.aca_lesson_calendar(e.id,l.id) cal
 where l.course_id=e.course_id and l.page_id='6.6' and l.status='published'
 and now()>=cal.released_at and now()<coalesce(cal.weekend_ends_at,cal.first_open_until))))
 )
$$;
revoke all on function private.aca_submission_eligible(uuid,uuid,boolean) from public,anon,authenticated;

create function private.aca_submission_storage_allowed(p_name text,p_write boolean)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from public.aca_phase_two_submission_files f
 join public.aca_phase_two_submissions s on s.id=f.submission_id
 where f.object_path=p_name and not f.discarded and private.aca_submission_identity() is not null
 and (case when p_write then s.state='draft' and s.learner_id=private.aca_submission_identity()
 and private.aca_submission_eligible(s.enrollment_id,s.learner_id,s.revision>1)
 else s.learner_id=private.aca_submission_identity() or
 (s.state<>'draft' and public.is_aca_curriculum_owner()) end))
$$;
revoke all on function private.aca_submission_storage_allowed(text,boolean) from public,anon,authenticated;
grant execute on function private.aca_submission_storage_allowed(text,boolean) to authenticated;
create policy aca_submission_upload on storage.objects for insert to authenticated
with check(bucket_id='aca-phase-two-submissions' and private.aca_submission_storage_allowed(name,true));
create policy aca_submission_read on storage.objects for select to authenticated
using(bucket_id='aca-phase-two-submissions' and private.aca_submission_storage_allowed(name,false));
-- No UPDATE or DELETE policy. A stored object is immutable even after review.
-- Abandoned draft objects are logically discarded, never silently overwritten or deleted.

create function private.aca_submission_uploaded(f public.aca_phase_two_submission_files)
returns boolean language sql stable security definer set search_path='' as $$
 select exists(select 1 from storage.objects o where o.bucket_id='aca-phase-two-submissions'
 and o.name=f.object_path and o.metadata->>'size'=f.byte_size::text
 and o.metadata->>'mimetype'=f.mime_type)
$$;
revoke all on function private.aca_submission_uploaded(public.aca_phase_two_submission_files) from public,anon,authenticated;

create function public.aca_phase_two_submission_state(p_enrollment_id uuid)
returns jsonb language plpgsql stable security definer set search_path='' as $$
declare u uuid:=private.aca_submission_identity(); e public.enrollments%rowtype; s public.aca_phase_two_submissions%rowtype;
begin
 if u is null then raise exception 'Authentication required'; end if;
 select x.* into e from public.enrollments x join public.courses c on c.id=x.course_id
 where x.id=p_enrollment_id and c.code='phase-two-ai-professional-builder';
 if not found or (e.learner_id<>u and not public.is_aca_curriculum_owner()) then raise exception 'Submission access denied';end if;
 select * into s from public.aca_phase_two_submissions where enrollment_id=e.id order by revision desc limit 1;
 return jsonb_build_object('enrollment_id',e.id,
 'can_prepare',e.learner_id=u and (s.id is null or s.state in ('draft','revision_requested')) and private.aca_submission_eligible(e.id,u,coalesce(s.revision>1 or s.state='revision_requested',false)),
 'attempts',coalesce((select jsonb_agg(to_jsonb(a)||jsonb_build_object('files',coalesce((select jsonb_agg(to_jsonb(f)||jsonb_build_object('uploaded',private.aca_submission_uploaded(f)) order by f.created_at,f.id) from public.aca_phase_two_submission_files f where f.submission_id=a.id and not f.discarded),'[]'::jsonb)) order by a.revision desc)
 from public.aca_phase_two_submissions a where a.enrollment_id=e.id and (e.learner_id=u or a.state<>'draft')),'[]'::jsonb));
end $$;

create function public.aca_phase_two_submission_enrollment()
returns uuid language sql stable security definer set search_path='' as $$
 select e.id from public.enrollments e join public.courses c on c.id=e.course_id
 where e.learner_id=private.aca_submission_identity() and c.code='phase-two-ai-professional-builder'
 and (exists(select 1 from public.aca_phase_two_submissions s where s.enrollment_id=e.id)
 or private.aca_submission_eligible(e.id,e.learner_id,false)) limit 1
$$;

create function public.aca_phase_two_prepare_submission(p_enrollment_id uuid)
returns uuid language plpgsql security definer set search_path='' as $$
declare u uuid:=private.aca_submission_identity(); e public.enrollments%rowtype; s public.aca_phase_two_submissions%rowtype; answer uuid; next_rev integer;
begin
 if u is null then raise exception 'Authentication required';end if;
 select * into e from public.enrollments where id=p_enrollment_id and learner_id=u for update;
 if not found then raise exception 'Submission access denied';end if;
 select * into s from public.aca_phase_two_submissions where enrollment_id=e.id order by revision desc limit 1 for update;
 if s.id is not null and s.state not in ('draft','revision_requested') then raise exception 'Your submission is already recorded';end if;
 next_rev:=case when s.state='draft' then s.revision else coalesce(s.revision,0)+1 end;
 if not private.aca_submission_eligible(e.id,u,next_rev>1) then raise exception 'Submission is not available';end if;
 if s.state='draft' then return s.id;end if;
 insert into public.aca_phase_two_submissions(enrollment_id,learner_id,revision) values(e.id,u,next_rev) returning id into answer;
 return answer;
end $$;

create function public.aca_phase_two_reserve_submission_file(p_submission_id uuid,p_request_id uuid,p_filename text,p_size bigint,p_mime text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=private.aca_submission_identity(); s public.aca_phase_two_submissions%rowtype; f public.aca_phase_two_submission_files%rowtype; fid uuid:=gen_random_uuid();
begin
 select * into s from public.aca_phase_two_submissions where id=p_submission_id and learner_id=u for update;
 if u is null or not found or s.state<>'draft' or not private.aca_submission_eligible(s.enrollment_id,u,s.revision>1) then raise exception 'Submission file access denied';end if;
 if p_request_id is null or p_filename is null or length(btrim(p_filename)) not between 1 and 180 or (p_filename ~ '[[:cntrl:]]' or position('/' in p_filename)>0 or position(chr(92) in p_filename)>0) then raise exception 'Invalid file name or request';end if;
 select * into f from public.aca_phase_two_submission_files where submission_id=s.id and request_id=p_request_id;
 if found then
 if f.discarded or f.filename<>p_filename or f.byte_size<>p_size or f.mime_type<>p_mime then raise exception 'File request conflict';end if;
 return to_jsonb(f)||jsonb_build_object('uploaded',private.aca_submission_uploaded(f));
 end if;
 if (select count(*) from public.aca_phase_two_submission_files where submission_id=s.id and not discarded)>=5
 or (select count(*) from public.aca_phase_two_submission_files where submission_id=s.id)>=10 then raise exception 'Submission file limit reached';end if;
 insert into public.aca_phase_two_submission_files(id,submission_id,request_id,filename,byte_size,mime_type,object_path)
 values(fid,s.id,p_request_id,p_filename,p_size,p_mime,s.id::text||'/'||fid::text) returning * into f;
 return to_jsonb(f)||jsonb_build_object('uploaded',false);
end $$;

create function public.aca_phase_two_discard_submission_file(p_submission_id uuid,p_file_id uuid)
returns void language plpgsql security definer set search_path='' as $$
declare u uuid:=private.aca_submission_identity(); s public.aca_phase_two_submissions%rowtype;
begin
 select * into s from public.aca_phase_two_submissions where id=p_submission_id and learner_id=u for update;
 if u is null or not found or s.state<>'draft' then raise exception 'Only draft files may be removed';end if;
 update public.aca_phase_two_submission_files set discarded=true where id=p_file_id and submission_id=s.id;
 if not found then raise exception 'File not found';end if;
end $$;

create function public.aca_phase_two_submit_final(p_submission_id uuid)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=private.aca_submission_identity(); s public.aca_phase_two_submissions%rowtype; pr public.aca_phase_two_project_records%rowtype;
begin
 select * into s from public.aca_phase_two_submissions where id=p_submission_id and learner_id=u for update;
 if u is null or not found then raise exception 'Submission access denied';end if;
 -- A retry after an ambiguous response returns exactly the original receipt.
 if s.state<>'draft' then return jsonb_build_object('id',s.id,'revision',s.revision,'submitted_at',s.submitted_at);end if;
 if not private.aca_submission_eligible(s.enrollment_id,u,s.revision>1) then raise exception 'Submission is not available';end if;
 if not exists(select 1 from public.aca_phase_two_submission_files f where f.submission_id=s.id and not f.discarded)
 or exists(select 1 from public.aca_phase_two_submission_files f where f.submission_id=s.id and not f.discarded and not private.aca_submission_uploaded(f)) then raise exception 'Upload all retained files before submitting';end if;
 select * into pr from public.aca_phase_two_project_records where enrollment_id=s.enrollment_id and learner_id=u for share;
 if not found then raise exception 'Project Record unavailable';end if;
 update public.aca_phase_two_submissions set state='submitted',submitted_at=now(),project_version=pr.version_number,project_title=pr.project_title where id=s.id returning * into s;
 return jsonb_build_object('id',s.id,'revision',s.revision,'submitted_at',s.submitted_at);
end $$;

create function public.aca_phase_two_submission_queue(p_offset integer default 0)
returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if private.aca_submission_identity() is null or not public.is_aca_curriculum_owner() then raise exception 'Reviewer authorization required';end if;
 return coalesce((select jsonb_agg(to_jsonb(q) order by q.submitted_at desc,q.id) from (
 select s.id,s.enrollment_id,s.revision,s.state,s.project_title,s.project_version,s.submitted_at,s.reviewed_at,p.display_name
 from public.aca_phase_two_submissions s join public.profiles p on p.id=s.learner_id
 where s.state<>'draft'
 order by s.submitted_at desc,s.id limit 25 offset greatest(0,least(coalesce(p_offset,0),100000))) q),'[]'::jsonb);
end $$;

create function public.aca_phase_two_review_final(p_submission_id uuid,p_decision text,p_rubric_reference text,p_note text)
returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=private.aca_submission_identity();s public.aca_phase_two_submissions%rowtype; e public.enrollments%rowtype;
begin
 if u is null or not public.is_aca_curriculum_owner() then raise exception 'Reviewer authorization required';end if;
 if p_decision is null or p_decision not in ('revision_requested','credential_approved','not_approved')
 or coalesce(length(btrim(p_rubric_reference)),0) not between 1 and 250 or coalesce(length(btrim(p_note)),0) not between 1 and 4000 then raise exception 'An approved rubric reference and human review rationale are required';end if;
 select * into s from public.aca_phase_two_submissions where id=p_submission_id for update;
 if not found or s.learner_id=u then raise exception 'Independent reviewer and submitted record required';end if;
 if s.state<>'submitted' then
 if s.state=p_decision and s.reviewer_id=u and s.rubric_reference=btrim(p_rubric_reference) and s.review_note=btrim(p_note) then return to_jsonb(s);end if;
 raise exception 'This submission has already been decided or is not submitted';end if;
 if exists(select 1 from public.aca_phase_two_submission_files f where f.submission_id=s.id and not f.discarded and not private.aca_submission_uploaded(f)) then raise exception 'Submission file recovery is required before review';end if;
 if p_decision='credential_approved' then
 select * into e from public.enrollments where id=s.enrollment_id for share;
 if e.status not in ('active','completed','expired') or now()>=private.aca_installment_access_deadline(e.id)
 or not exists(select 1 from public.lessons l where l.course_id=e.course_id and l.status='published' and l.is_required)
 or exists(select 1 from public.lessons l where l.course_id=e.course_id and l.status='published' and l.is_required and not exists(select 1 from public.lesson_progress lp where lp.enrollment_id=e.id and lp.learner_id=e.learner_id and lp.course_id=e.course_id and lp.lesson_id=l.id and lp.status='completed')) then
 raise exception 'Required coursework and enrollment eligibility must be verified before credential approval';end if;
 end if;
 update public.aca_phase_two_submissions set state=p_decision,reviewed_at=now(),reviewer_id=u,rubric_reference=btrim(p_rubric_reference),review_note=btrim(p_note),credential_id=case when p_decision='credential_approved' then gen_random_uuid() end where id=s.id returning * into s;
 return to_jsonb(s);
end $$;

-- Explicit grants: only authenticated callers; every definer checks ownership/role.
do $$
declare signature text;
begin
 foreach signature in array array[
 'public.aca_phase_two_submission_state(uuid)','public.aca_phase_two_submission_enrollment()',
 'public.aca_phase_two_prepare_submission(uuid)','public.aca_phase_two_reserve_submission_file(uuid,uuid,text,bigint,text)',
 'public.aca_phase_two_discard_submission_file(uuid,uuid)','public.aca_phase_two_submit_final(uuid)',
 'public.aca_phase_two_submission_queue(integer)','public.aca_phase_two_review_final(uuid,text,text,text)']
 loop execute 'revoke all on function '||signature||' from public,anon,authenticated'; execute 'grant execute on function '||signature||' to authenticated';end loop;
end $$;
commit;
