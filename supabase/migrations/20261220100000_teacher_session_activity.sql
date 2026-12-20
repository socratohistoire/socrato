-- Apply after 20260813100000_teacher_access_grants.sql.
alter table socrato.teacher_access_grants
  add column if not exists valid_after timestamptz;
create table if not exists socrato.teacher_session_activity (
  session_id uuid primary key,
  last_active_at timestamptz not null
);
alter table socrato.teacher_session_activity enable row level security;
revoke all on socrato.teacher_access_grants, socrato.teacher_session_activity from anon, authenticated, public;
