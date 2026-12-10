-- Launch features.
--
-- A person can seal an answer before anyone has joined. It stays on their
-- user id for 48 hours past the 05:00 boundary of that night, then it can
-- be copied onto the couple when a partner arrives.
--
-- The question night itself is 05:00 in the earlier partner timezone. This
-- database stores the offset each person last reported so the app can agree.
--
-- Doodles live in a private bucket. Only couple members can read them.
-- A send is limited on the server. The app does not show that limit.
--
-- One partner may write Sunday's question. A mood is one row per person
-- per night and is simply absent after that night.

alter table public.profiles
  add column if not exists timezone_offset_min smallint,
  add column if not exists mood_push boolean not null default false;

alter table public.couples
  add column if not exists question_weekday smallint not null default 0;

create table if not exists public.pending_answers (
  user_id uuid primary key references auth.users(id) on delete cascade,
  night_date date not null,
  prompt_key text,
  answer text not null default '',
  photo_path text,
  voice_path text,
  voice_ms int,
  offset_min smallint not null default 0,
  created_at timestamptz not null default now()
);

alter table public.pending_answers enable row level security;

drop policy if exists "a person reads their sealed answer" on public.pending_answers;
create policy "a person reads their sealed answer" on public.pending_answers
for select using (user_id = auth.uid());

drop policy if exists "a person writes their sealed answer" on public.pending_answers;
create policy "a person writes their sealed answer" on public.pending_answers
for insert with check (user_id = auth.uid());

drop policy if exists "a person updates their sealed answer" on public.pending_answers;
create policy "a person updates their sealed answer" on public.pending_answers
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.couple_questions (
  couple_id uuid not null references public.couples(id) on delete cascade,
  night_date date not null,
  author_id uuid not null references auth.users(id),
  body text not null,
  created_at timestamptz not null default now(),
  primary key (couple_id, night_date)
);

alter table public.couple_questions enable row level security;

drop policy if exists "the couple reads the written question" on public.couple_questions;
create policy "the couple reads the written question" on public.couple_questions
for select using (public.is_couple_member(couple_id));

drop policy if exists "the author writes the question" on public.couple_questions;
create policy "the author writes the question" on public.couple_questions
for insert with check (author_id = auth.uid() and public.is_couple_member(couple_id));

create table if not exists public.moods (
  user_id uuid not null references auth.users(id) on delete cascade,
  night_date date not null,
  mood text not null check (mood in ('clear', 'clouds', 'rain', 'storm', 'starry')),
  note text not null default '',
  created_at timestamptz not null default now(),
  primary key (user_id, night_date)
);

alter table public.moods enable row level security;

drop policy if exists "you read moods in your couple" on public.moods;
create policy "you read moods in your couple" on public.moods
for select using (
  user_id = auth.uid()
  or exists (
    select 1
    from public.couple_members mine
    join public.couple_members theirs on theirs.couple_id = mine.couple_id
    where mine.user_id = auth.uid() and theirs.user_id = moods.user_id
  )
);

drop policy if exists "you set your own mood" on public.moods;
create policy "you set your own mood" on public.moods
for insert with check (user_id = auth.uid());

drop policy if exists "you update your own mood" on public.moods;
create policy "you update your own mood" on public.moods
for update using (user_id = auth.uid()) with check (user_id = auth.uid());

create table if not exists public.doodles (
  id uuid primary key default gen_random_uuid(),
  couple_id uuid not null references public.couples(id) on delete cascade,
  from_user uuid not null references auth.users(id),
  storage_path text not null,
  created_at timestamptz not null default now()
);

alter table public.doodles enable row level security;

drop policy if exists "the couple reads doodles" on public.doodles;
create policy "the couple reads doodles" on public.doodles
for select using (public.is_couple_member(couple_id));

drop policy if exists "you send a doodle" on public.doodles;
create policy "you send a doodle" on public.doodles
for insert with check (from_user = auth.uid() and public.is_couple_member(couple_id));

insert into storage.buckets (id, name, public)
values ('doodles', 'doodles', false)
on conflict (id) do nothing;

drop policy if exists "couple reads doodle files" on storage.objects;
create policy "couple reads doodle files" on storage.objects
for select to authenticated
using (
  bucket_id = 'doodles'
  and public.is_couple_member(((storage.foldername(name))[1])::uuid)
);

drop policy if exists "you upload your doodle" on storage.objects;
create policy "you upload your doodle" on storage.objects
for insert to authenticated
with check (
  bucket_id = 'doodles'
  and auth.uid()::text = (storage.foldername(name))[2]
  and public.is_couple_member(((storage.foldername(name))[1])::uuid)
);

-- Quiet limit: 30 doodles an hour. The app does not mention the number.
create or replace function public.send_doodle(p_path text)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_recent int;
  v_id uuid;
begin
  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    raise exception 'Pair with your partner first.' using errcode = 'P0001';
  end if;
  select count(*) into v_recent
  from public.doodles
  where from_user = auth.uid() and created_at > now() - interval '1 hour';
  if v_recent >= 30 then
    return null;
  end if;
  insert into public.doodles (couple_id, from_user, storage_path)
  values (v_couple, auth.uid(), p_path)
  returning id into v_id;
  return v_id;
end;
$function$;

revoke all on function public.send_doodle(text) from public, anon;
grant execute on function public.send_doodle(text) to authenticated;
