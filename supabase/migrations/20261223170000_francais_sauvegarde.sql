begin;
-- The key is supplied only on the authenticated, editable student page.
alter table socrato.writing_copies
  add column device_key text default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  add column saved_at timestamptz not null default now();
update socrato.writing_copies set device_key=null where submitted_at is not null;

create table socrato.writing_versions (
  task_id uuid not null,
  student_id text not null,
  version integer not null,
  saved_at timestamptz not null,
  draft jsonb not null,
  primary key (task_id,student_id,version),
  foreign key (task_id,student_id) references socrato.writing_copies(task_id,student_id) on delete cascade
);
alter table socrato.writing_versions enable row level security;
revoke all on socrato.writing_versions from anon,authenticated,public;

-- The optimistic update locks this copy. A rejected write never rotates its history.
create function socrato.keep_writing_versions() returns trigger
language plpgsql set search_path = '' as $$
begin
  if new.submitted_at is not null then
    new.device_key := null;
    delete from socrato.writing_versions where task_id=old.task_id and student_id=old.student_id;
  elsif old.draft is not null and old.draft is distinct from new.draft then
    insert into socrato.writing_versions values (old.task_id,old.student_id,old.version,old.saved_at,old.draft);
    delete from socrato.writing_versions where task_id=old.task_id and student_id=old.student_id and version in
      (select version from socrato.writing_versions where task_id=old.task_id and student_id=old.student_id
       order by version desc offset 5);
  end if;
  new.saved_at := now();
  return new;
end;
$$;
create trigger save_writing_versions before update of draft,submitted_at on socrato.writing_copies
for each row execute function socrato.keep_writing_versions();
commit;
