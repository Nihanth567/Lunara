-- One question a night.
--
-- The ritual is a single sealed line. History still reads grateful, cute and
-- grow, so a night from before this change still opens. Nothing in this file
-- drops a column or a table.
--
-- entries.prompt_key is the exact wording shown that night.
-- answer is the one line. A photo and a voice note sit beside it.
-- couple_prompt_swaps is one row per couple per night. Members can read it.
-- The swap itself goes through swap_prompt, which refuses once anyone has
-- submitted or a swap already exists.
-- profiles keeps the colour and the onboarding answers on the person.
-- couples.next_together is the countdown date.
-- promises gain a tick mode and a timeframe. A tick is a promise_proofs row
-- with a null photo. Photo proofs still go through prove_promise, which no
-- longer adds Embers. The loft tables stay.

alter table public.entries
  add column if not exists prompt_key text,
  add column if not exists answer text not null default '',
  add column if not exists answer_photo_path text,
  add column if not exists answer_voice_path text,
  add column if not exists answer_voice_duration_ms integer;

alter table public.profiles
  add column if not exists color text,
  add column if not exists otter_fur smallint not null default 0,
  add column if not exists otter_thing smallint not null default 0,
  add column if not exists more_of text[] not null default '{}',
  add column if not exists living text;

alter table public.couples
  add column if not exists next_together date;

alter table public.promises
  add column if not exists mode text not null default 'photo',
  add column if not exists timeframe text not null default 'week';

alter table public.promises drop constraint if exists promises_mode_check;
alter table public.promises
  add constraint promises_mode_check check (mode in ('photo', 'tick'));

alter table public.promises drop constraint if exists promises_timeframe_check;
alter table public.promises
  add constraint promises_timeframe_check check (timeframe in ('week', 'month', 'none'));

create table if not exists public.couple_prompt_swaps (
  couple_id uuid not null references public.couples(id) on delete cascade,
  date date not null,
  prompt_key text not null,
  swapped_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (couple_id, date)
);

alter table public.couple_prompt_swaps enable row level security;

drop policy if exists "swaps are readable by the couple" on public.couple_prompt_swaps;
create policy "swaps are readable by the couple" on public.couple_prompt_swaps
for select using (public.is_couple_member(couple_id));

-- Inserts go through swap_prompt so a second swap, or a swap after an answer, cannot land.

create or replace function public.swap_prompt(p_date date, p_key text)
returns text
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = 'P0001';
  end if;

  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    raise exception 'Pair with your partner first.' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from public.entries
    where couple_id = v_couple and date = p_date and submitted = true
  ) then
    raise exception 'Tonight is already answered.' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from public.couple_prompt_swaps
    where couple_id = v_couple and date = p_date
  ) then
    raise exception 'Tonight already has its one swap.' using errcode = 'P0001';
  end if;

  insert into public.couple_prompt_swaps (couple_id, date, prompt_key, swapped_by)
  values (v_couple, p_date, p_key, auth.uid());

  return p_key;
end;
$function$;

revoke all on function public.swap_prompt(date, text) from public, anon;
grant execute on function public.swap_prompt(date, text) to authenticated;

create or replace function public.create_shared_promise(p_title text, p_mode text, p_timeframe text)
returns uuid
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_active int;
  v_premium boolean;
  v_id uuid;
  v_title text;
begin
  v_title := trim(coalesce(p_title, ''));
  if char_length(v_title) < 1 or char_length(v_title) > 80 then
    raise exception 'Keep the promise to a short line.' using errcode = 'P0001';
  end if;
  if p_mode not in ('photo', 'tick') then
    raise exception 'Pick a way to keep it.' using errcode = 'P0001';
  end if;
  if p_timeframe not in ('week', 'month', 'none') then
    raise exception 'Pick a timeframe.' using errcode = 'P0001';
  end if;

  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    raise exception 'Pair with your partner first.' using errcode = 'P0001';
  end if;

  select count(*) into v_active
  from public.promises
  where couple_id = v_couple and completed_at is null;

  select coalesce(bool_or(p.is_subscribed), false) into v_premium
  from public.couple_members cm
  join public.profiles p on p.id = cm.user_id
  where cm.couple_id = v_couple;

  if v_active >= 1 and not v_premium then
    raise exception 'You have one promise going. With Lunara Plus you can keep as many as you like.' using errcode = 'P0001';
  end if;

  insert into public.promises (couple_id, title, schedule, created_by, mode, timeframe)
  values (v_couple, v_title, '', auth.uid(), p_mode, p_timeframe)
  returning id into v_id;
  return v_id;
end;
$function$;

create or replace function public.tick_promise(p_promise uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_members int;
  v_proofs int;
begin
  select couple_id into v_couple from public.promises where id = p_promise;
  if v_couple is null or not public.is_couple_member(v_couple) then
    raise exception 'That promise is not yours.' using errcode = 'P0001';
  end if;

  insert into public.promise_proofs (promise_id, user_id, drop_id)
  values (p_promise, auth.uid(), null)
  on conflict (promise_id, user_id) do nothing;

  select member_count into v_members from public.couples where id = v_couple;
  select count(*) into v_proofs from public.promise_proofs where promise_id = p_promise;

  if v_members >= 2 and v_proofs >= v_members then
    update public.promises set completed_at = coalesce(completed_at, now()) where id = p_promise;
    return jsonb_build_object('complete', true);
  end if;

  return jsonb_build_object('complete', false);
end;
$function$;

-- Photo proofs still record the night. They no longer pay out a currency.
create or replace function public.prove_promise(p_promise uuid, p_drop uuid)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_members int;
  v_proofs int;
begin
  select couple_id into v_couple from public.promises where id = p_promise;
  if v_couple is null or not public.is_couple_member(v_couple) then
    raise exception 'That promise is not yours.' using errcode = 'P0001';
  end if;

  if not exists (
    select 1 from public.drops
    where id = p_drop and couple_id = v_couple and from_user = auth.uid() and kind = 'photo'
  ) then
    raise exception 'A photo you sent is what proves it.' using errcode = 'P0001';
  end if;

  insert into public.promise_proofs (promise_id, user_id, drop_id)
  values (p_promise, auth.uid(), p_drop)
  on conflict (promise_id, user_id) do nothing;

  select member_count into v_members from public.couples where id = v_couple;
  select count(*) into v_proofs from public.promise_proofs where promise_id = p_promise;

  if v_members >= 2 and v_proofs >= v_members then
    update public.promises set completed_at = coalesce(completed_at, now()) where id = p_promise;
    return jsonb_build_object('complete', true);
  end if;

  return jsonb_build_object('complete', false);
end;
$function$;

revoke all on function public.create_shared_promise(text, text, text) from public, anon;
revoke all on function public.tick_promise(uuid) from public, anon;
grant execute on function public.create_shared_promise(text, text, text) to authenticated;
grant execute on function public.tick_promise(uuid) to authenticated;
