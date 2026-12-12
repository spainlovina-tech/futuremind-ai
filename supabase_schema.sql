-- FUTUREMIND AI account and decision-history schema
-- Run this in the Supabase SQL Editor for your own project.
-- Row Level Security ensures each signed-in user can access only their own records.

create table if not exists public.decisions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  question text not null check (char_length(question) between 12 and 1200),
  summary text default '',
  horizon text default '',
  created_at timestamptz not null default now()
);

create index if not exists decisions_user_created_idx
  on public.decisions (user_id, created_at desc);

alter table public.decisions enable row level security;

drop policy if exists "Users can read their own decisions" on public.decisions;
create policy "Users can read their own decisions"
  on public.decisions for select
  to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own decisions" on public.decisions;
create policy "Users can insert their own decisions"
  on public.decisions for insert
  to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can update their own decisions" on public.decisions;
create policy "Users can update their own decisions"
  on public.decisions for update
  to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own decisions" on public.decisions;
create policy "Users can delete their own decisions"
  on public.decisions for delete
  to authenticated
  using (auth.uid() = user_id);

grant select, insert, update, delete on public.decisions to authenticated;


-- Stage 4 + 5: private outcome reflections for the Reality Feedback Loop.
-- Apply this after the original decisions table has been created.
create table if not exists public.decision_feedback (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  decision_id uuid references public.decisions(id) on delete set null,
  decision_question text not null check (char_length(decision_question) between 1 and 1200),
  outcome_status text not null check (char_length(outcome_status) <= 80),
  assumptions_review text not null check (char_length(assumptions_review) <= 100),
  reflection text not null default '' check (char_length(reflection) <= 1000),
  created_at timestamptz not null default now()
);

create index if not exists decision_feedback_user_created_idx
  on public.decision_feedback (user_id, created_at desc);

alter table public.decision_feedback enable row level security;

drop policy if exists "Users can read their own feedback" on public.decision_feedback;
create policy "Users can read their own feedback"
  on public.decision_feedback for select to authenticated
  using (auth.uid() = user_id);

drop policy if exists "Users can insert their own feedback" on public.decision_feedback;
create policy "Users can insert their own feedback"
  on public.decision_feedback for insert to authenticated
  with check (auth.uid() = user_id);

drop policy if exists "Users can delete their own feedback" on public.decision_feedback;
create policy "Users can delete their own feedback"
  on public.decision_feedback for delete to authenticated
  using (auth.uid() = user_id);
