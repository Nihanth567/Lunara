/**
 * Locket drops, freezes, the know-me round, and a together-since date.
 *
 * Drops are visible to both partners immediately — that is the point, and it
 * is the opposite of the ritual. Know-me answers stay sealed until both
 * people have finished the round (10 rows: 5 questions × self and guess).
 * Freezes pause a streak night; they do not count it.
 */

-- ─── Drops ───────────────────────────────────────────────────────────────────

create table if not exists public.drops (
  id           uuid        primary key default gen_random_uuid(),
  couple_id    uuid        not null references public.couples(id) on delete cascade,
  from_user    uuid        not null references auth.users(id) on delete cascade,
  kind         text        not null check (kind in ('photo', 'note', 'hug')),
  caption      text        not null default '',
  storage_path text,
  created_at   timestamptz not null default now(),
  constraint drops_caption_len check (char_length(caption) <= 80),
  constraint drops_photo_has_path check (kind <> 'photo' or storage_path is not null)
);

create index if not exists drops_couple_created_idx
  on public.drops (couple_id, created_at desc);

alter table public.drops enable row level security;

drop policy if exists "drops are readable by the couple" on public.drops;
create policy "drops are readable by the couple" on public.drops
for select using (public.is_couple_member(couple_id));

drop policy if exists "partners can send their own drops" on public.drops;
create policy "partners can send their own drops" on public.drops
for insert with check (
  from_user = auth.uid()
  and public.is_couple_member(couple_id)
);

drop policy if exists "partners can delete their own drops" on public.drops;
create policy "partners can delete their own drops" on public.drops
for delete using (from_user = auth.uid());

-- ─── Drop photos ─────────────────────────────────────────────────────────────
-- Path: {couple_id}/{user_id}/{drop_id}.jpg
-- Readable by either member. Writable and deletable only from your own folder.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'drops',
  'drops',
  false,
  8388608,
  array['image/jpeg', 'image/jpg', 'image/png', 'image/heic', 'image/webp']
)
on conflict (id) do update
  set public             = excluded.public,
      file_size_limit    = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "drop photos are readable by the couple" on storage.objects;
create policy "drop photos are readable by the couple"
on storage.objects for select to authenticated
using (
  bucket_id = 'drops'
  and exists (
    select 1 from public.couple_members cm
    where cm.user_id = auth.uid()
      and cm.couple_id::text = (storage.foldername(name))[1]
  )
);

drop policy if exists "partners can upload their own drop photos" on storage.objects;
create policy "partners can upload their own drop photos"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'drops'
  and (storage.foldername(name))[2] = auth.uid()::text
  and exists (
    select 1 from public.couple_members cm
    where cm.user_id = auth.uid()
      and cm.couple_id::text = (storage.foldername(name))[1]
  )
);

drop policy if exists "partners can delete their own drop photos" on storage.objects;
create policy "partners can delete their own drop photos"
on storage.objects for delete to authenticated
using (
  bucket_id = 'drops'
  and (storage.foldername(name))[2] = auth.uid()::text
);

-- ─── Streak freezes ──────────────────────────────────────────────────────────

create table if not exists public.streak_freezes (
  couple_id  uuid        not null references public.couples(id) on delete cascade,
  date       date        not null,
  created_by uuid        not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (couple_id, date)
);

alter table public.streak_freezes enable row level security;

drop policy if exists "freezes are readable by the couple" on public.streak_freezes;
create policy "freezes are readable by the couple" on public.streak_freezes
for select using (public.is_couple_member(couple_id));

drop policy if exists "partners can rest a night" on public.streak_freezes;
create policy "partners can rest a night" on public.streak_freezes
for insert with check (
  created_by = auth.uid()
  and public.is_couple_member(couple_id)
);

-- ─── Streak recompute, with freezes ──────────────────────────────────────────
-- Mirrors lib/streak.ts, including rule 5: a freeze pauses a night. It does
-- not add to the length and it does not spend the one-night grace. Together
-- points stay the count of completed nights.

create or replace function public.apply_couple_streaks(p_couple_id uuid)
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  done          date[];
  freezes       date[];
  d             date;
  prev          date;
  gap           date;
  unfrozen      int;
  run_len       int := 0;
  run_grace     boolean := false;
  longest       int := 0;
  current_s     int := 0;
  cursor_date   date;
  probe         date;
  grace_used    boolean := false;
  members       int;
  steps         int := 0;
  probe_steps   int;
begin
  select member_count into members from public.couples where id = p_couple_id;

  select coalesce(array_agg(sf.date), '{}') into freezes
  from public.streak_freezes sf
  where sf.couple_id = p_couple_id;

  select array_agg(t.date order by t.date) into done
  from (
    select date
    from public.entries
    where couple_id = p_couple_id and submitted = true
    group by date
    having count(distinct user_id) = members and members = 2
  ) t;

  if done is null then
    update public.couples
    set current_streak = 0,
        together_points = 0
    where id = p_couple_id;
    return;
  end if;

  prev := null;
  foreach d in array done loop
    if prev is null then
      run_len := 1;
      run_grace := false;
    else
      unfrozen := 0;
      gap := prev + 1;
      while gap < d loop
        if not (gap = any(freezes)) then
          unfrozen := unfrozen + 1;
        end if;
        gap := gap + 1;
      end loop;
      if unfrozen = 0 then
        run_len := run_len + 1;
      elsif unfrozen = 1 and not run_grace then
        run_grace := true;
        run_len := run_len + 1;
      else
        run_len := 1;
        run_grace := false;
      end if;
    end if;
    longest := greatest(longest, run_len);
    prev := d;
  end loop;

  cursor_date := case when current_date = any(done) then current_date else current_date - 1 end;
  grace_used := false;
  steps := 0;

  loop
    steps := steps + 1;
    exit when steps > 800;
    if cursor_date = any(done) then
      current_s := current_s + 1;
      cursor_date := cursor_date - 1;
    elsif cursor_date = any(freezes) then
      cursor_date := cursor_date - 1;
    elsif not grace_used then
      probe := cursor_date - 1;
      probe_steps := 0;
      while probe = any(freezes) and probe_steps < 40 loop
        probe := probe - 1;
        probe_steps := probe_steps + 1;
      end loop;
      if probe = any(done) then
        grace_used := true;
        cursor_date := cursor_date - 1;
      else
        exit;
      end if;
    else
      exit;
    end if;
  end loop;

  update public.couples
  set current_streak  = current_s,
      longest_streak  = greatest(longest_streak, longest, current_s),
      together_points = coalesce(array_length(done, 1), 0)
  where id = p_couple_id;
end;
$function$;

create or replace function public.recompute_couple_streaks()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  perform public.apply_couple_streaks(new.couple_id);
  return new;
end;
$function$;

comment on function public.recompute_couple_streaks() is
  'Mirrors lib/streak.ts, including streak freezes: both partners only; anchored to yesterday until tonight is complete; one missed night forgiven per run; a freeze pauses without counting; together_points is the count of completed nights.';

create or replace function public.recompute_streaks_on_freeze()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
begin
  perform public.apply_couple_streaks(coalesce(new.couple_id, old.couple_id));
  return coalesce(new, old);
end;
$function$;

drop trigger if exists streak_freezes_recompute on public.streak_freezes;
create trigger streak_freezes_recompute
  after insert or delete on public.streak_freezes
  for each row execute function public.recompute_streaks_on_freeze();

-- ─── How well do you know me ─────────────────────────────────────────────────
-- 5 questions × 2 roles = 10. Keep in step with KNOW_ME_QUESTIONS.

create table if not exists public.know_me_answers (
  couple_id   uuid        not null references public.couples(id) on delete cascade,
  user_id     uuid        not null references auth.users(id) on delete cascade,
  round_id    text        not null,
  question_id text        not null,
  role        text        not null check (role in ('self', 'guess')),
  choice_id   text        not null,
  updated_at  timestamptz not null default now(),
  primary key (couple_id, user_id, round_id, question_id, role)
);

alter table public.know_me_answers enable row level security;

create or replace function public.know_me_round_open(p_couple uuid, p_round text)
returns boolean
language sql
stable
security definer
set search_path to 'public'
as $function$
  select (
    select count(*) from (
      select user_id
      from public.know_me_answers
      where couple_id = p_couple and round_id = p_round
      group by user_id
      having count(*) >= 10
    ) finished
  ) >= 2;
$function$;

drop policy if exists "know-me answers stay sealed until both finish" on public.know_me_answers;
create policy "know-me answers stay sealed until both finish" on public.know_me_answers
for select using (
  user_id = auth.uid()
  or (
    public.is_couple_member(couple_id)
    and public.know_me_round_open(couple_id, round_id)
  )
);

drop policy if exists "partners write their own know-me answers" on public.know_me_answers;
create policy "partners write their own know-me answers" on public.know_me_answers
for insert with check (
  user_id = auth.uid()
  and public.is_couple_member(couple_id)
);

drop policy if exists "partners update their own know-me answers" on public.know_me_answers;
create policy "partners update their own know-me answers" on public.know_me_answers
for update using (user_id = auth.uid())
with check (user_id = auth.uid() and public.is_couple_member(couple_id));

-- ─── Together-since, for the anniversary reminder ────────────────────────────

create table if not exists public.couple_markers (
  couple_id      uuid        primary key references public.couples(id) on delete cascade,
  together_since date,
  updated_at     timestamptz not null default now()
);

alter table public.couple_markers enable row level security;

drop policy if exists "markers are readable by the couple" on public.couple_markers;
create policy "markers are readable by the couple" on public.couple_markers
for select using (public.is_couple_member(couple_id));

drop policy if exists "partners can set together-since" on public.couple_markers;
create policy "partners can set together-since" on public.couple_markers
for insert with check (public.is_couple_member(couple_id));

drop policy if exists "partners can update together-since" on public.couple_markers;
create policy "partners can update together-since" on public.couple_markers
for update using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

-- ─── Realtime ────────────────────────────────────────────────────────────────

do $pub$
begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime') then
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'drops'
    ) then
      alter publication supabase_realtime add table public.drops;
    end if;
    if not exists (
      select 1 from pg_publication_tables
      where pubname = 'supabase_realtime' and schemaname = 'public' and tablename = 'streak_freezes'
    ) then
      alter publication supabase_realtime add table public.streak_freezes;
    end if;
  end if;
end
$pub$;
