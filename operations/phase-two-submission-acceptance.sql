-- Test against actual PostgreSQL roles and RLS, using only disposable fixture data.
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$
declare eid uuid:='00000000-0000-4000-8000-000000000020'; sid uuid; f jsonb; receipt jsonb; repeated jsonb; denied boolean;
begin
 assert public.aca_phase_two_submission_enrollment()=eid;
 sid:=public.aca_phase_two_prepare_submission(eid);
 assert public.aca_phase_two_prepare_submission(eid)=sid,'duplicate draft';
 f:=public.aca_phase_two_reserve_submission_file(sid,'00000000-0000-4000-8000-000000000040','portfolio.pdf',4,'application/pdf');
 assert public.aca_phase_two_reserve_submission_file(sid,'00000000-0000-4000-8000-000000000040','portfolio.pdf',4,'application/pdf')->>'id'=f->>'id','duplicate file';
 denied:=false;begin perform public.aca_phase_two_submit_final(sid);exception when others then denied:=true;end;assert denied,'receipt without upload';
 denied:=false;begin insert into storage.objects(bucket_id,name,metadata) values('aca-phase-two-submissions','guessed/path','{"size":4,"mimetype":"application/pdf"}');exception when insufficient_privilege then denied:=true;end;assert denied,'unreserved storage write';
 insert into storage.objects(bucket_id,name,metadata) values('aca-phase-two-submissions',f->>'object_path','{"size":4,"mimetype":"application/pdf"}');
 assert public.aca_phase_two_submission_state(eid)#>>'{attempts,0,files,0,uploaded}'='true';
 receipt:=public.aca_phase_two_submit_final(sid);
 repeated:=public.aca_phase_two_submit_final(sid);
 assert receipt=repeated and receipt->>'submitted_at' is not null,'receipt not idempotent';
 denied:=false;begin perform public.aca_phase_two_review_final(sid,'credential_approved','Rubric fixture','Fixture decision');exception when others then denied:=true;end;assert denied,'learner reviewer escalation';
 denied:=false;begin perform public.aca_phase_two_discard_submission_file(sid,(f->>'id')::uuid);exception when others then denied:=true;end;assert denied,'submitted file removed';
 delete from storage.objects where name=f->>'object_path';
 assert exists(select 1 from storage.objects where name=f->>'object_path'),'immutable file was deleted';
 perform set_config('fixture.submission',sid::text,false);
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000002',false);
do $$ declare denied boolean:=false;begin
 assert (select count(*)=0 from storage.objects),'other learner file read';
 begin perform public.aca_phase_two_submission_state('00000000-0000-4000-8000-000000000020');exception when others then denied:=true;end;assert denied,'other learner submission read';
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $$ declare sid uuid:=current_setting('fixture.submission')::uuid; denied boolean:=false;begin
 assert jsonb_array_length(public.aca_phase_two_submission_queue(0))=1;
 assert (select count(*)=1 from storage.objects),'reviewer cannot see submitted file';
 begin perform public.aca_phase_two_review_final(sid,'credential_approved','Rubric fixture','Fixture approval');exception when others then denied:=true;end;assert denied,'credential awarded before coursework';
 perform public.aca_phase_two_review_final(sid,'revision_requested','Rubric fixture','Revise the evidence');
end $$;
reset role;
update enrollments set status='expired';
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ declare eid uuid:='00000000-0000-4000-8000-000000000020'; sid uuid; f jsonb;begin
 assert public.aca_phase_two_submission_enrollment()=eid,'review record lost after expiry';
 sid:=public.aca_phase_two_prepare_submission(eid);
 assert public.aca_phase_two_submission_state(eid)#>>'{attempts,0,revision}'='2';
 f:=public.aca_phase_two_reserve_submission_file(sid,'00000000-0000-4000-8000-000000000041','revision.pdf',4,'application/pdf');
 insert into storage.objects(bucket_id,name,metadata) values('aca-phase-two-submissions',f->>'object_path','{"size":4,"mimetype":"application/pdf"}');
 perform public.aca_phase_two_submit_final(sid);
 perform set_config('fixture.revision',sid::text,false);
end $$;
reset role;
insert into lesson_progress select e.id,e.learner_id,e.course_id,l.id,'completed' from enrollments e join lessons l on l.course_id=e.course_id;
set role authenticated;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000003',false);
do $$ declare sid uuid:=current_setting('fixture.revision')::uuid; a jsonb;b jsonb;begin
 a:=public.aca_phase_two_review_final(sid,'credential_approved','Rubric fixture','Evidence reviewed');
 b:=public.aca_phase_two_review_final(sid,'credential_approved','Rubric fixture','Evidence reviewed');
 assert a->>'credential_id' is not null and a=b,'credential decision not stable';
end $$;
select set_config('request.jwt.claim.sub','00000000-0000-4000-8000-000000000001',false);
do $$ begin
 assert public.aca_phase_two_submission_state('00000000-0000-4000-8000-000000000020')#>>'{attempts,0,state}'='credential_approved';
 assert public.aca_phase_two_submission_state('00000000-0000-4000-8000-000000000020')#>>'{attempts,1,state}'='revision_requested';
end $$;
reset role;
do $$ begin
 assert not has_function_privilege('anon','public.aca_phase_two_submit_final(uuid)','execute');
 assert not has_table_privilege('authenticated','public.aca_phase_two_submissions','update');
 assert (select count(*)=2 from public.aca_phase_two_submissions);
end $$;
