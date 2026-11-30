-- ================================================================
-- OpportunityAI — Full Supabase Schema v2
-- Run the entire contents in your Supabase SQL Editor (once).
-- ================================================================

-- ----------------------------------------------------------------
-- HELPER: auto-create a profile row when a user signs up
-- ----------------------------------------------------------------
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email,'@',1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

-- drop & recreate the trigger so re-running is idempotent
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ----------------------------------------------------------------
-- 1. PROFILES  (linked 1-to-1 to auth.users)
-- ----------------------------------------------------------------
create table if not exists public.profiles (
  id               uuid references auth.users on delete cascade primary key,
  email            text,
  full_name        text        not null default '',
  college          text        default '',
  degree           text        default '',
  graduation_year  text        default '',
  career_interests text        default '',          -- free-form text field
  target_role      text        default 'GenAI Engineer',
  experience_level text        default 'Student / Beginner',
  location_pref    text        default 'Remote / Hybrid',
  bio              text        default '',
  skills           text[]      default '{}',
  avatar_url       text        default null,
  created_at       timestamptz default now(),
  updated_at       timestamptz default now()
);

alter table public.profiles enable row level security;

drop policy if exists "Users can view own profile"   on public.profiles;
drop policy if exists "Users can insert own profile" on public.profiles;
drop policy if exists "Users can update own profile" on public.profiles;

create policy "Users can view own profile"
  on public.profiles for select using (auth.uid() = id);
create policy "Users can insert own profile"
  on public.profiles for insert with check (auth.uid() = id);
create policy "Users can update own profile"
  on public.profiles for update using (auth.uid() = id);

-- ----------------------------------------------------------------
-- 2. RESUME ANALYSES
-- ----------------------------------------------------------------
create table if not exists public.resume_analyses (
  id               uuid        default gen_random_uuid() primary key,
  user_id          uuid        references auth.users on delete cascade not null,
  file_name        text        not null,
  file_path        text,
  ats_score        integer     not null check (ats_score >= 0 and ats_score <= 100),
  summary          text        not null,
  strengths        jsonb       not null default '[]'::jsonb,
  weaknesses       jsonb       not null default '[]'::jsonb,
  technical_skills text[]      not null default '{}',
  missing_keywords text[]      not null default '{}',
  project_feedback jsonb       not null default '[]'::jsonb,
  recommendations  jsonb       not null default '[]'::jsonb,
  is_demo          boolean     not null default false,
  created_at       timestamptz default now()
);

alter table public.resume_analyses enable row level security;

drop policy if exists "Users can view own resume analyses"   on public.resume_analyses;
drop policy if exists "Users can insert own resume analyses" on public.resume_analyses;
drop policy if exists "Users can delete own resume analyses" on public.resume_analyses;

create policy "Users can view own resume analyses"
  on public.resume_analyses for select using (auth.uid() = user_id);
create policy "Users can insert own resume analyses"
  on public.resume_analyses for insert with check (auth.uid() = user_id);
create policy "Users can delete own resume analyses"
  on public.resume_analyses for delete using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 3. CAREER GOALS
-- ----------------------------------------------------------------
create table if not exists public.career_goals (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        references auth.users on delete cascade not null unique,
  target_role text        not null default 'GenAI Engineer',
  timeline    text        default '6 months',
  priorities  text[]      default '{}',
  notes       text        default '',
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table public.career_goals enable row level security;

create policy "Users can manage own career goals"
  on public.career_goals for all using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 4. LEARNING ROADMAPS
-- ----------------------------------------------------------------
create table if not exists public.roadmaps (
  id              uuid        default gen_random_uuid() primary key,
  user_id         uuid        references auth.users on delete cascade not null,
  target_role     text        not null,
  duration_days   integer     not null check (duration_days in (30, 60, 90)),
  current_skills  text[]      not null default '{}',
  missing_skills  jsonb       not null default '[]'::jsonb,
  improve_skills  jsonb       not null default '[]'::jsonb,
  weeks           jsonb       not null default '[]'::jsonb,
  completed_tasks text[]      not null default '{}',
  is_demo         boolean     not null default false,
  created_at      timestamptz default now(),
  updated_at      timestamptz default now()
);

alter table public.roadmaps enable row level security;

drop policy if exists "Users can view own roadmaps"   on public.roadmaps;
drop policy if exists "Users can insert own roadmaps" on public.roadmaps;
drop policy if exists "Users can update own roadmaps" on public.roadmaps;
drop policy if exists "Users can delete own roadmaps" on public.roadmaps;

create policy "Users can view own roadmaps"
  on public.roadmaps for select using (auth.uid() = user_id);
create policy "Users can insert own roadmaps"
  on public.roadmaps for insert with check (auth.uid() = user_id);
create policy "Users can update own roadmaps"
  on public.roadmaps for update using (auth.uid() = user_id);
create policy "Users can delete own roadmaps"
  on public.roadmaps for delete using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 5. RECOMMENDED PROJECTS
-- ----------------------------------------------------------------
create table if not exists public.recommended_projects (
  id          uuid        default gen_random_uuid() primary key,
  user_id     uuid        references auth.users on delete cascade not null,
  roadmap_id  uuid        references public.roadmaps on delete cascade,
  title       text        not null,
  description text        default '',
  skills      text[]      default '{}',
  difficulty  text        default 'Intermediate',
  status      text        default 'not_started' check (status in ('not_started','in_progress','completed')),
  created_at  timestamptz default now(),
  updated_at  timestamptz default now()
);

alter table public.recommended_projects enable row level security;

create policy "Users can manage own recommended projects"
  on public.recommended_projects for all using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 6. JOB MATCHES  (saved/bookmarked internships)
-- ----------------------------------------------------------------
create table if not exists public.saved_internships (
  id             uuid        default gen_random_uuid() primary key,
  user_id        uuid        references auth.users on delete cascade not null,
  internship_id  text        not null,
  created_at     timestamptz default now(),
  unique(user_id, internship_id)
);

alter table public.saved_internships enable row level security;

drop policy if exists "Users can manage own saved internships" on public.saved_internships;

create policy "Users can manage own saved internships"
  on public.saved_internships for all using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 7. AI CAREER ASSISTANT — CHAT SESSIONS & MESSAGES
-- ----------------------------------------------------------------
create table if not exists public.chat_sessions (
  id         uuid        default gen_random_uuid() primary key,
  user_id    uuid        references auth.users on delete cascade not null,
  title      text        not null default 'Career Mentoring Session',
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

alter table public.chat_sessions enable row level security;

drop policy if exists "Users can manage own chat sessions" on public.chat_sessions;

create policy "Users can manage own chat sessions"
  on public.chat_sessions for all using (auth.uid() = user_id);

create table if not exists public.chat_messages (
  id         uuid        default gen_random_uuid() primary key,
  session_id uuid        references public.chat_sessions on delete cascade not null,
  user_id    uuid        references auth.users on delete cascade not null,
  role       text        not null check (role in ('user', 'assistant')),
  content    text        not null,
  created_at timestamptz default now()
);

alter table public.chat_messages enable row level security;

drop policy if exists "Users can manage own chat messages" on public.chat_messages;

create policy "Users can manage own chat messages"
  on public.chat_messages for all using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 8. INTERVIEW SESSIONS
-- ----------------------------------------------------------------
create table if not exists public.interview_sessions (
  id           uuid        default gen_random_uuid() primary key,
  user_id      uuid        references auth.users on delete cascade not null,
  role_applied text        not null,
  questions    jsonb       not null default '[]'::jsonb,
  answers      jsonb       not null default '[]'::jsonb,
  feedback     jsonb       not null default '[]'::jsonb,
  score        integer     check (score >= 0 and score <= 100),
  created_at   timestamptz default now()
);

alter table public.interview_sessions enable row level security;

create policy "Users can manage own interview sessions"
  on public.interview_sessions for all using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 9. USER PROGRESS  (aggregate stats / streaks)
-- ----------------------------------------------------------------
create table if not exists public.user_progress (
  id                  uuid        default gen_random_uuid() primary key,
  user_id             uuid        references auth.users on delete cascade not null unique,
  tasks_completed     integer     default 0,
  resumes_analyzed    integer     default 0,
  roadmaps_generated  integer     default 0,
  chat_messages_sent  integer     default 0,
  current_streak_days integer     default 0,
  last_active_at      timestamptz default now(),
  created_at          timestamptz default now(),
  updated_at          timestamptz default now()
);

alter table public.user_progress enable row level security;

create policy "Users can manage own progress"
  on public.user_progress for all using (auth.uid() = user_id);

-- ----------------------------------------------------------------
-- 10. STORAGE BUCKET — private resumes
-- ----------------------------------------------------------------
insert into storage.buckets (id, name, public)
values ('resumes', 'resumes', false)
on conflict (id) do nothing;

drop policy if exists "Users can upload own resumes" on storage.objects;
drop policy if exists "Users can read own resumes"   on storage.objects;
drop policy if exists "Users can delete own resumes" on storage.objects;

create policy "Users can upload own resumes"
  on storage.objects for insert
  with check (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can read own resumes"
  on storage.objects for select
  using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);

create policy "Users can delete own resumes"
  on storage.objects for delete
  using (bucket_id = 'resumes' and auth.uid()::text = (storage.foldername(name))[1]);
