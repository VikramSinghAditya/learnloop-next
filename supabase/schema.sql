-- ==========================================================
-- Learnloop database schema for Supabase (Postgres)
-- Paste this whole file into: Supabase -> SQL Editor -> Run
-- ==========================================================

-- 1. Courses (public catalogue) --------------------------------
create table if not exists public.courses (
  id         bigint generated always as identity primary key,
  title      text not null,
  category   text not null,
  level      text not null,
  lessons    int  not null,
  hours      int  not null,
  rating     numeric(2,1) not null default 4.5,
  icon       text not null default '📘',
  color      text not null default '#e3f0ff',
  created_at timestamptz not null default now()
);

-- 2. Enrollments (one row per student per course) ---------------
create table if not exists public.enrollments (
  id         bigint generated always as identity primary key,
  user_id    uuid   not null references auth.users(id) on delete cascade,
  course_id  bigint not null references public.courses(id) on delete cascade,
  progress   int    not null default 0 check (progress between 0 and 100),
  created_at timestamptz not null default now(),
  unique (user_id, course_id)
);

-- 3. Newsletter subscribers -------------------------------------
create table if not exists public.subscribers (
  id         bigint generated always as identity primary key,
  email      text not null unique check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  created_at timestamptz not null default now()
);

-- 4. Row Level Security: this is what keeps the data safe -------
alter table public.courses     enable row level security;
alter table public.enrollments enable row level security;
alter table public.subscribers enable row level security;

-- Anyone can read the course catalogue
create policy "Courses are public"
  on public.courses for select
  using (true);

-- Students can only see and change their own enrollments
create policy "Read own enrollments"
  on public.enrollments for select to authenticated
  using (auth.uid() = user_id);

create policy "Enroll yourself"
  on public.enrollments for insert to authenticated
  with check (auth.uid() = user_id);

create policy "Update own progress"
  on public.enrollments for update to authenticated
  using (auth.uid() = user_id) with check (auth.uid() = user_id);

create policy "Leave a course"
  on public.enrollments for delete to authenticated
  using (auth.uid() = user_id);

-- Visitors can add their email, but nobody can read the list from the website
create policy "Anyone can subscribe"
  on public.subscribers for insert to anon, authenticated
  with check (true);

-- 5. Starter courses --------------------------------------------
insert into public.courses (title, category, level, lessons, hours, rating, icon, color) values
  ('Python for Beginners', 'Programming', 'Beginner', 32, 6, 4.9, '🐍', '#e3f0ff'),
  ('Web Development with HTML, CSS & JS', 'Programming', 'Beginner', 45, 9, 4.8, '🌐', '#e6f7f2'),
  ('Data Analysis with Excel', 'Data', 'Beginner', 24, 4, 4.7, '📊', '#fff4d6'),
  ('SQL for Data Work', 'Data', 'Intermediate', 28, 5, 4.8, '🗄️', '#ece9ff'),
  ('UI Design Fundamentals', 'Design', 'Beginner', 26, 5, 4.9, '🎨', '#ffe9ec'),
  ('Figma in a Weekend', 'Design', 'Beginner', 14, 3, 4.7, '✏️', '#e3f0ff'),
  ('Financial Accounting Basics', 'Business', 'Beginner', 22, 4, 4.6, '💼', '#fff4d6'),
  ('Digital Marketing Essentials', 'Business', 'Intermediate', 30, 6, 4.7, '📣', '#e6f7f2'),
  ('Spoken English for Interviews', 'Languages', 'Beginner', 20, 4, 4.8, '🗣️', '#ece9ff'),
  ('German A1 Starter', 'Languages', 'Beginner', 36, 8, 4.6, '🇩🇪', '#ffe9ec');
