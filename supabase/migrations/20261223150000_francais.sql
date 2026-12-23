begin;
-- Assignments have a frozen roster. Access also requires a current membership.
create table socrato.writing_tasks (
 id uuid primary key, teacher_id text not null references socrato.teachers(id) on delete cascade,
 genre text not null check(genre in ('opinion','recit','libre')),
 kind text not null check(kind in ('formative','sommative')),
 title text not null check(length(title) between 1 and 180),
 instructions text not null check(length(instructions) between 1 and 6000),
 dossier bytea check(octet_length(dossier)<=4000000),
 created_at timestamptz not null default now()
);
create index writing_teacher on socrato.writing_tasks(teacher_id);
create table socrato.writing_copies (
 task_id uuid references socrato.writing_tasks(id) on delete cascade,
 student_id text references socrato.students(id) on delete cascade,
 draft jsonb, version integer not null default 0, submitted_at timestamptz,
 review jsonb, verified_at timestamptz, approved_at timestamptz,
 primary key(task_id,student_id),
 check(approved_at is null or (review is not null and submitted_at is not null))
);
-- One submission per student, even when several assigned groups overlap.
create table socrato.writing_recipients (
 task_id uuid not null,
 student_id text not null,
 group_id text not null references socrato.groups(id) on delete cascade,
 primary key(task_id,student_id,group_id),
 foreign key(task_id,student_id) references socrato.writing_copies(task_id,student_id) on delete cascade
);
alter table socrato.writing_recipients enable row level security;
create index writing_student on socrato.writing_copies(student_id);
alter table socrato.writing_tasks enable row level security;
alter table socrato.writing_copies enable row level security;
revoke all on socrato.writing_tasks,socrato.writing_copies,socrato.writing_recipients from anon,authenticated,public;
commit;
