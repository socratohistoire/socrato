begin;
set local lock_timeout = '3s';
-- Le choix ne modifie ni les anciennes activités (ARP), ni les brouillons.
create table if not exists socrato.teacher_section_c_preferences (
  teacher_id text primary key references socrato.teachers(id) on delete cascade,
  method text not null check (method in ('arp', 'schema')),
  chosen_at timestamptz not null default now()
);
alter table socrato.teacher_section_c_preferences enable row level security;
revoke all on socrato.teacher_section_c_preferences from public, anon, authenticated;
alter table socrato.activities add column if not exists section_c_method text
  check (section_c_method in ('arp', 'schema'));
commit;
