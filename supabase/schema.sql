-- DNS COMMAND CENTRE — Supabase PostgreSQL Schema with Row Level Security (RLS)
-- Run this in your Supabase SQL Editor to enable cloud persistence.

create extension if not exists "uuid-ossp";

-- 1. User Profiles & Preferences
create table if not exists public.user_preferences (
  user_id uuid primary key references auth.users(id) on delete cascade,
  candidate_name text not null default 'Cadet Aspirant',
  target_exam_date date not null default (current_date + interval '120 days'),
  start_date date not null default current_date,
  daily_study_hours numeric(3,1) not null default 4.0,
  theme text not null default 'dark',
  target_companies text[] not null default array['Synergy Marine Group'],
  notifications_enabled boolean not null default false,
  updated_at timestamptz not null default now()
);

-- 2. Subjects & Topics
create table if not exists public.subjects (
  id text primary key,
  name text not null,
  description text
);

create table if not exists public.topics (
  id text primary key,
  subject_id text not null references public.subjects(id) on delete cascade,
  name text not null,
  estimated_minutes integer not null default 45
);

-- 3. Questions Bank (seeded + AI-generated)
create table if not exists public.questions (
  id text primary key,
  user_id uuid references auth.users(id) on delete cascade, -- null = global seed
  question text not null,
  options jsonb not null,
  correct_answer integer not null check (correct_answer between 0 and 3),
  explanation text not null,
  subject text not null,
  topic text not null,
  difficulty text not null check (difficulty in ('easy', 'moderate', 'difficult')),
  source text not null check (source in ('verified_pyq', 'memory_based_pyq', 'official_sample', 'exam_pattern_practice', 'ai_generated')),
  year integer,
  exam_category text not null,
  created_at timestamptz not null default now()
);

-- 4. Question Attempts
create table if not exists public.question_attempts (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null,
  subject text not null,
  topic text not null,
  selected_answer integer not null,
  correct_answer integer not null,
  is_correct boolean not null,
  time_spent_sec integer not null default 0,
  mode text not null default 'practice',
  attempted_at timestamptz not null default now()
);

-- 5. Mock Tests & Results
create table if not exists public.mock_tests (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  exam_category text not null,
  duration_minutes integer not null,
  total_questions integer not null,
  created_at timestamptz not null default now()
);

create table if not exists public.mock_test_results (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  mock_test_id uuid references public.mock_tests(id) on delete set null,
  title text not null,
  exam_category text not null,
  duration_minutes integer not null,
  total_questions integer not null,
  attempted integer not null,
  correct integer not null,
  incorrect integer not null,
  unattempted integer not null,
  score numeric(6,2) not null,
  max_score numeric(6,2) not null,
  accuracy integer not null,
  avg_time_per_question_sec integer not null,
  subject_breakdown jsonb not null default '{}'::jsonb,
  weak_topics text[] not null default '{}',
  recommendations text[] not null default '{}',
  completed_at timestamptz not null default now()
);

-- 6. Flashcards & Progress
create table if not exists public.flashcards (
  id text primary key,
  deck text not null,
  front text not null,
  back text not null,
  category text not null,
  difficulty text not null default 'moderate'
);

create table if not exists public.flashcard_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  card_id text not null,
  repetitions integer not null default 0,
  interval_days integer not null default 1,
  next_review_date date not null default current_date,
  last_reviewed_at timestamptz not null default now(),
  ease_factor numeric(4,2) not null default 2.5,
  primary key (user_id, card_id)
);

-- 7. Study Plans & Daily Tasks
create table if not exists public.study_plans (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_number integer not null check (day_number between 1 and 120),
  study_hours_target numeric(3,1) not null default 4.0,
  notes text,
  unique (user_id, day_number)
);

create table if not exists public.daily_tasks (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  day_number integer not null,
  task_id text not null,
  title text not null,
  subject text not null,
  duration_minutes integer not null default 30,
  completed boolean not null default false,
  updated_at timestamptz not null default now(),
  unique (user_id, day_number, task_id)
);

-- 8. Revision Schedules
create table if not exists public.revision_schedules (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  subject text not null,
  topic text not null,
  stage_day integer not null check (stage_day in (1, 3, 7, 14, 30)),
  due_date date not null,
  completed boolean not null default false,
  notes text
);

-- 9. Interview Sessions & Responses
create table if not exists public.interview_sessions (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  company text not null,
  category text not null,
  average_score numeric(4,2) not null default 0,
  started_at timestamptz not null default now()
);

create table if not exists public.interview_responses (
  id uuid primary key default uuid_generate_v4(),
  session_id uuid not null references public.interview_sessions(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null,
  user_answer text not null,
  evaluation jsonb not null,
  created_at timestamptz not null default now()
);

-- 10. Maritime Updates (publicly readable, service-role writable)
create table if not exists public.maritime_updates (
  id text primary key,
  headline text not null,
  published_at date not null,
  source text not null,
  url text not null,
  summary text not null,
  why_it_matters text not null,
  label text not null check (label in ('Important', 'Informational', 'Action Required')),
  category text not null,
  verified boolean not null default true,
  fetched_at timestamptz not null default now()
);

-- 11. Medical Checklist & Documents
create table if not exists public.medical_checklist (
  user_id uuid primary key references auth.users(id) on delete cascade,
  height_cm numeric(5,2),
  weight_kg numeric(5,2),
  right_eye_vision text,
  left_eye_vision text,
  ishihara_practice_score integer,
  updated_at timestamptz not null default now()
);

create table if not exists public.documents (
  id uuid primary key default uuid_generate_v4(),
  user_id uuid not null references auth.users(id) on delete cascade,
  doc_key text not null,
  name text not null,
  category text not null,
  status text not null check (status in ('available', 'pending', 'not_applicable')),
  notes text,
  unique (user_id, doc_key)
);

-- 12. Full App State Snapshot (fast sync for guest-to-cloud migration)
create table if not exists public.user_app_state (
  user_id uuid primary key references auth.users(id) on delete cascade,
  state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- Enable RLS on all user tables
alter table public.user_preferences enable row level security;
alter table public.questions enable row level security;
alter table public.question_attempts enable row level security;
alter table public.mock_tests enable row level security;
alter table public.mock_test_results enable row level security;
alter table public.flashcard_progress enable row level security;
alter table public.study_plans enable row level security;
alter table public.daily_tasks enable row level security;
alter table public.revision_schedules enable row level security;
alter table public.interview_sessions enable row level security;
alter table public.interview_responses enable row level security;
alter table public.maritime_updates enable row level security;
alter table public.medical_checklist enable row level security;
alter table public.documents enable row level security;
alter table public.user_app_state enable row level security;

-- RLS Policies (Users can only read/write their own rows)
create policy "Users manage own preferences" on public.user_preferences for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Read global or own questions" on public.questions for select using (user_id is null or auth.uid() = user_id);
create policy "Users insert own questions" on public.questions for insert with check (auth.uid() = user_id);
create policy "Users manage own attempts" on public.question_attempts for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own mock_tests" on public.mock_tests for all using (user_id is null or auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own mock_test_results" on public.mock_test_results for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own flashcard_progress" on public.flashcard_progress for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own study_plans" on public.study_plans for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own daily_tasks" on public.daily_tasks for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own revision_schedules" on public.revision_schedules for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own interview_sessions" on public.interview_sessions for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own interview_responses" on public.interview_responses for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Public read maritime_updates" on public.maritime_updates for select using (true);
create policy "Users manage own medical_checklist" on public.medical_checklist for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own documents" on public.documents for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "Users manage own app_state" on public.user_app_state for all using (auth.uid() = user_id) with check (auth.uid() = user_id);
