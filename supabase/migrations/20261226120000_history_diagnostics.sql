begin;
-- Pilote facultatif. Seul le serveur y accède, pour le titulaire de l’activité.
create table socrato.diagnostic_pilots (
  teacher_id text primary key references socrato.teachers(id) on delete cascade
);
create table socrato.diagnostic_observations (
  id uuid primary key default gen_random_uuid(),
  student_id text not null references socrato.students(id) on delete cascade,
  activity_id text not null references socrato.activities(id) on delete cascade,
  question_id text not null,
  diagnostic jsonb not null,
  fingerprint text not null,
  observed_at timestamptz not null default now(),
  verdict jsonb,
  reviewed_at timestamptz,
  unique(student_id, activity_id, question_id, fingerprint)
);
create index diagnostic_observations_recent on socrato.diagnostic_observations(activity_id,observed_at desc);
alter table socrato.diagnostic_pilots enable row level security;
alter table socrato.diagnostic_observations enable row level security;
revoke all on socrato.diagnostic_pilots, socrato.diagnostic_observations from public, anon, authenticated;
commit;
