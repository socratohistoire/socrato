begin;
create table socrato.history_drafts (
  student_id text not null references socrato.students(id) on delete cascade,
  activity_id text not null references socrato.activities(id) on delete cascade,
  question_id text not null,
  device_key text not null default replace(gen_random_uuid()::text || gen_random_uuid()::text, '-', ''),
  version integer not null default 0,
  saved_at timestamptz not null default now(),
  content text not null default '' check (octet_length(content) <= 180000),
  previous jsonb not null default '[]' check (jsonb_array_length(previous) <= 5),
  primary key (student_id, activity_id, question_id)
);
alter table socrato.history_drafts enable row level security;
revoke all on socrato.history_drafts from anon,authenticated,public;

-- Only a confirmed progress transition retires a draft. A network failure
-- during analysis cannot delete the text, and an old tab cannot resurrect it.
create function socrato.retire_history_drafts() returns trigger
language plpgsql set search_path = '' as $$
begin
  delete from socrato.history_drafts
    where student_id=new.student_id and activity_id=new.activity_id
      and question_id=any(new.completed_question_ids);
  return new;
end;
$$;
create trigger retire_history_drafts after insert or update of completed_question_ids
on socrato.student_progress for each row execute function socrato.retire_history_drafts();
commit;
