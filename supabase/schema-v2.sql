-- ==========================================================
-- Learnloop database additions: admins + lessons (videos)
-- Run this AFTER schema.sql: Supabase -> SQL Editor -> Run
-- Safe to run more than once.
-- ==========================================================

-- 1. Admins ------------------------------------------------------
-- Nobody can read or change this table from the website.
-- You add admins yourself in the SQL Editor (see the end of this file).
create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

-- 2. Admins can add, edit and delete courses ----------------------
alter table public.courses alter column lessons set default 0;

drop policy if exists "Admins add courses" on public.courses;
create policy "Admins add courses"
  on public.courses for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins edit courses" on public.courses;
create policy "Admins edit courses"
  on public.courses for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete courses" on public.courses;
create policy "Admins delete courses"
  on public.courses for delete to authenticated
  using (public.is_admin());

-- 3. Lessons (each one has a video link) --------------------------
create table if not exists public.lessons (
  id          bigint generated always as identity primary key,
  course_id   bigint not null references public.courses(id) on delete cascade,
  title       text not null,
  video_url   text not null check (video_url ~ '^https://'),
  sort_order  int  not null check (sort_order >= 1),
  created_at  timestamptz not null default now(),
  unique (course_id, sort_order)
);
alter table public.lessons enable row level security;

-- Lesson 1 of every course is a free preview for everyone.
-- The rest are visible only to students enrolled in that course (and admins).
drop policy if exists "Read lessons" on public.lessons;
create policy "Read lessons"
  on public.lessons for select
  using (
    sort_order = 1
    or public.is_admin()
    or exists (
      select 1 from public.enrollments e
      where e.course_id = lessons.course_id and e.user_id = auth.uid()
    )
  );

drop policy if exists "Admins add lessons" on public.lessons;
create policy "Admins add lessons"
  on public.lessons for insert to authenticated
  with check (public.is_admin());

drop policy if exists "Admins edit lessons" on public.lessons;
create policy "Admins edit lessons"
  on public.lessons for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

drop policy if exists "Admins delete lessons" on public.lessons;
create policy "Admins delete lessons"
  on public.lessons for delete to authenticated
  using (public.is_admin());

-- 4. Keep the "lessons" number on each course card accurate -------
create or replace function public.sync_lesson_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  cid bigint;
begin
  cid := coalesce(new.course_id, old.course_id);
  update public.courses
     set lessons = (select count(*) from public.lessons where course_id = cid)
   where id = cid;
  return null;
end;
$$;

drop trigger if exists lessons_count on public.lessons;
create trigger lessons_count
  after insert or delete on public.lessons
  for each row execute function public.sync_lesson_count();

-- 5. MAKE YOURSELF AN ADMIN ---------------------------------------
-- First sign up on the website with your email. Then run this one line
-- in the SQL Editor, replacing the email with yours:
--
--   insert into public.admins (user_id)
--   select id from auth.users where email = 'you@example.com';
