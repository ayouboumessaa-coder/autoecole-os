-- DRIVEPULSE — Initial schema (Phase 2: Authentication and database)
-- Multi-tenant driving education platform. All data isolated by organization_id.

-- Enable extensions
create extension if not exists "pgcrypto";

-- ------------------------------------------------------------
-- organizations
-- ------------------------------------------------------------
create table organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  ice text,
  email text,
  phone text,
  address text,
  city text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- profiles (extends Supabase auth.users)
-- ------------------------------------------------------------
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text,
  role text not null check (role in ('platform_admin','school_manager','instructor','student')),
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- memberships (school-level membership & role)
-- ------------------------------------------------------------
create table memberships (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references profiles(id) on delete cascade,
  organization_id uuid not null references organizations(id) on delete cascade,
  role text not null check (role in ('school_manager','instructor','student')),
  created_at timestamptz not null default now(),
  unique (user_id, organization_id)
);

-- ------------------------------------------------------------
-- students
-- ------------------------------------------------------------
create table students (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  instructor_id uuid references profiles(id) on delete set null,
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  date_of_birth date,
  license_category text,
  file_number text,
  status text not null default 'active' check (status in ('active','archived')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- instructors
-- ------------------------------------------------------------
create table instructors (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  user_id uuid not null references profiles(id) on delete cascade,
  hire_date date,
  active boolean not null default true,
  unique (user_id)
);

-- ------------------------------------------------------------
-- skill_catalog (configurable skill catalog)
-- ------------------------------------------------------------
create table skill_catalog (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  name text not null,
  description text,
  category text not null,
  license_categories text[] not null default '{}',
  evaluation_criteria text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- lessons (practical lesson management)
-- ------------------------------------------------------------
create table lessons (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references organizations(id) on delete cascade,
  student_id uuid not null references students(id) on delete cascade,
  instructor_id uuid not null references profiles(id) on delete cascade,
  lesson_date date not null,
  start_time time not null,
  duration_minutes integer not null default 60,
  notes text,
  status text not null default 'planned' check (status in ('planned','completed','cancelled')),
  sync_status text not null default 'synced' check (sync_status in ('synced','pending','conflict')),
  sync_id text,
  deleted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- lesson_skills (skills covered in a lesson, scored 1-5)
-- ------------------------------------------------------------
create table lesson_skills (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references lessons(id) on delete cascade,
  skill_id uuid not null references skill_catalog(id) on delete cascade,
  score integer not null check (score >= 1 and score <= 5),
  assessed_at timestamptz not null default now(),
  assessed_by uuid references profiles(id) on delete set null,
  unique (lesson_id, skill_id)
);

-- ------------------------------------------------------------
-- skill_observations (instructor observations per assessed skill)
-- ------------------------------------------------------------
create table skill_observations (
  id uuid primary key default gen_random_uuid(),
  lesson_skill_id uuid not null references lesson_skills(id) on delete cascade,
  observation text not null,
  created_at timestamptz not null default now(),
  created_by uuid references profiles(id) on delete set null
);

-- ------------------------------------------------------------
-- learning_goals
-- ------------------------------------------------------------
create table learning_goals (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  instructor_id uuid references profiles(id) on delete set null,
  title text not null,
  description text,
  target_date date,
  status text not null default 'active' check (status in ('active','completed','cancelled')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- progress_snapshots (skill snapshots)
-- ------------------------------------------------------------
create table progress_snapshots (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references students(id) on delete cascade,
  skill_id uuid not null references skill_catalog(id) on delete cascade,
  snapshot_date date not null,
  average_score numeric(3,2) not null default 0,
  assessment_count integer not null default 0,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- audit_logs
-- ------------------------------------------------------------
create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid references organizations(id) on delete cascade,
  user_id uuid references profiles(id) on delete set null,
  action text not null,
  table_name text,
  record_id text,
  old_values jsonb,
  new_values jsonb,
  created_at timestamptz not null default now()
);

-- ------------------------------------------------------------
-- Indexes
-- ------------------------------------------------------------
create index idx_memberships_user on memberships(user_id);
create index idx_memberships_org on memberships(organization_id);
create index idx_students_org on students(organization_id);
create index idx_students_instructor on students(instructor_id);
create index idx_instructors_org on instructors(organization_id);
create index idx_skill_catalog_org on skill_catalog(organization_id);
create index idx_lessons_org on lessons(organization_id);
create index idx_lessons_student on lessons(student_id);
create index idx_lessons_instructor on lessons(instructor_id);
create index idx_lessons_date on lessons(lesson_date);
create index idx_lesson_skills_lesson on lesson_skills(lesson_id);
create index idx_lesson_skills_skill on lesson_skills(skill_id);
create index idx_skill_observations_lesson_skill on skill_observations(lesson_skill_id);
create index idx_learning_goals_student on learning_goals(student_id);
create index idx_progress_snapshots_student on progress_snapshots(student_id);
create index idx_progress_snapshots_skill on progress_snapshots(skill_id);
create index idx_audit_logs_org on audit_logs(organization_id);
create index idx_audit_logs_created_at on audit_logs(created_at);

-- ------------------------------------------------------------
-- Row Level Security
-- ------------------------------------------------------------
alter table organizations enable row level security;
alter table profiles enable row level security;
alter table memberships enable row level security;
alter table students enable row level security;
alter table instructors enable row level security;
alter table skill_catalog enable row level security;
alter table lessons enable row level security;
alter table lesson_skills enable row level security;
alter table skill_observations enable row level security;
alter table learning_goals enable row level security;
alter table progress_snapshots enable row level security;
alter table audit_logs enable row level security;

-- ------------------------------------------------------------
-- RLS policies: organizations
-- ------------------------------------------------------------
create policy "org_select_own_membership"
  on organizations for select
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.organization_id = organizations.id
    )
  );

create policy "org_insert_manager"
  on organizations for insert
  to authenticated
  with check (true);

create policy "org_update_own_membership"
  on organizations for update
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.organization_id = organizations.id
      and m.role = 'school_manager'
    )
  );

-- ------------------------------------------------------------
-- RLS policies: profiles
-- ------------------------------------------------------------
create policy "profiles_select_org_members"
  on profiles for select
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.user_id = profiles.id
    )
  );

create policy "profiles_insert_self"
  on profiles for insert
  to authenticated
  with check (auth.uid() = id);

create policy "profiles_update_self"
  on profiles for update
  to authenticated
  using (auth.uid() = id);

-- ------------------------------------------------------------
-- RLS policies: memberships
-- ------------------------------------------------------------
create policy "memberships_select_org"
  on memberships for select
  to authenticated
  using (
    exists (
      select 1 from memberships me
      where me.user_id = auth.uid()
      and me.organization_id = memberships.organization_id
    )
  );

create policy "memberships_insert_org_member"
  on memberships for insert
  to authenticated
  with check (auth.uid() = user_id);

-- ------------------------------------------------------------
-- RLS policies: students
-- ------------------------------------------------------------
create policy "students_select_org"
  on students for select
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = students.organization_id
    )
  );

create policy "students_insert_org"
  on students for insert
  to authenticated
  with check (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = students.organization_id
      and m.role in ('school_manager','instructor')
    )
  );

create policy "students_update_org"
  on students for update
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = students.organization_id
      and m.role in ('school_manager','instructor')
    )
  );

-- ------------------------------------------------------------
-- RLS policies: instructors
-- ------------------------------------------------------------
create policy "instructors_select_org"
  on instructors for select
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = instructors.organization_id
    )
  );

create policy "instructors_insert_manager"
  on instructors for insert
  to authenticated
  with check (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = instructors.organization_id
      and m.role = 'school_manager'
    )
  );

-- ------------------------------------------------------------
-- RLS policies: skill_catalog
-- ------------------------------------------------------------
create policy "skill_catalog_select_visible"
  on skill_catalog for select
  to authenticated
  using (
    is_active = true
    and (
      organization_id is null
      or exists (
        select 1 from memberships m
        where m.user_id = auth.uid()
        and m.organization_id = skill_catalog.organization_id
      )
    )
  );

create policy "skill_catalog_insert_manager_instructor"
  on skill_catalog for insert
  to authenticated
  with check (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.role in ('school_manager','instructor')
      and (m.organization_id = organization_id or organization_id is null)
    )
  );

-- ------------------------------------------------------------
-- RLS policies: lessons
-- ------------------------------------------------------------
create policy "lessons_select_org"
  on lessons for select
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = lessons.organization_id
      and (lessons.deleted_at is null)
    )
  );

create policy "lessons_insert_org"
  on lessons for insert
  to authenticated
  with check (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = lessons.organization_id
      and m.role in ('school_manager','instructor')
    )
  );

create policy "lessons_update_org"
  on lessons for update
  to authenticated
  using (
    exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = lessons.organization_id
      and m.role in ('school_manager','instructor')
    )
  );

-- ------------------------------------------------------------
-- RLS policies: lesson_skills
-- ------------------------------------------------------------
create policy "lesson_skills_select_lesson"
  on lesson_skills for select
  to authenticated
  using (
    exists (
      select 1 from lessons l
      join memberships m on m.organization_id = l.organization_id
      where l.id = lesson_skills.lesson_id
      and m.user_id = auth.uid()
    )
  );

create policy "lesson_skills_insert_org"
  on lesson_skills for insert
  to authenticated
  with check (
    exists (
      select 1 from lessons l
      join memberships m on m.organization_id = l.organization_id
      where l.id = lesson_skills.lesson_id
      and m.user_id = auth.uid()
      and m.role in ('school_manager','instructor')
    )
  );

-- ------------------------------------------------------------
-- RLS policies: skill_observations
-- ------------------------------------------------------------
create policy "skill_observations_select_lesson_skill"
  on skill_observations for select
  to authenticated
  using (
    exists (
      select 1 from lesson_skills ls
      join lessons l on l.id = ls.lesson_id
      join memberships m on m.organization_id = l.organization_id
      where ls.id = skill_observations.lesson_skill_id
      and m.user_id = auth.uid()
    )
  );

create policy "skill_observations_insert_org"
  on skill_observations for insert
  to authenticated
  with check (
    exists (
      select 1 from lesson_skills ls
      join lessons l on l.id = ls.lesson_id
      join memberships m on m.organization_id = l.organization_id
      where ls.id = skill_observations.lesson_skill_id
      and m.user_id = auth.uid()
      and m.role in ('school_manager','instructor')
    )
  );

-- ------------------------------------------------------------
-- RLS policies: learning_goals
-- ------------------------------------------------------------
create policy "learning_goals_select_student_org"
  on learning_goals for select
  to authenticated
  using (
    exists (
      select 1 from students s
      join memberships m on m.organization_id = s.organization_id
      where s.id = learning_goals.student_id
      and m.user_id = auth.uid()
    )
  );

create policy "learning_goals_insert_instructor"
  on learning_goals for insert
  to authenticated
  with check (
    exists (
      select 1 from students s
      join memberships m on m.organization_id = s.organization_id
      where s.id = learning_goals.student_id
      and m.user_id = auth.uid()
      and m.role in ('school_manager','instructor')
    )
  );

-- ------------------------------------------------------------
-- RLS policies: progress_snapshots
-- ------------------------------------------------------------
create policy "progress_snapshots_select_student_org"
  on progress_snapshots for select
  to authenticated
  using (
    exists (
      select 1 from students s
      join memberships m on m.organization_id = s.organization_id
      where s.id = progress_snapshots.student_id
      and m.user_id = auth.uid()
    )
  );

-- ------------------------------------------------------------
-- RLS policies: audit_logs
-- ------------------------------------------------------------
create policy "audit_logs_select_org"
  on audit_logs for select
  to authenticated
  using (
    organization_id is null
    or exists (
      select 1 from memberships m
      where m.user_id = auth.uid()
      and m.organization_id = audit_logs.organization_id
    )
  );

create policy "audit_logs_insert"
  on audit_logs for insert
  to authenticated
  with check (true);

-- ------------------------------------------------------------
-- Helper: update updated_at columns via triggers
-- ------------------------------------------------------------
create or replace function set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

do $$
declare tbl text;
begin
  for tbl in (
    select tablename from pg_tables
    where schemaname = 'public'
      and tablename in (
        'organizations','profiles','students','instructors',
        'skill_catalog','lessons','learning_goals'
      )
  ) loop
    execute format($f$
      create trigger %I_updated_at before update on %I
      for each row execute function set_updated_at();
    $f$, tbl, tbl);
  end loop;
end $$;

