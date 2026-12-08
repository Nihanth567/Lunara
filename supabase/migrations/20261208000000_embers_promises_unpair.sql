-- Embers, postcards, promises, and unpair.
--
-- Credits are insert-once rows. A second submit of the same night cannot
-- add the ritual or the pair bonus again. Market purchases lock the loft
-- row. Unpair sets a 7-day cooldown on a paying profile and leaves their
-- subscription flag alone. join_couple refuses a new partner while that
-- cooldown is open.

alter table public.loft_state
  add column if not exists glow_bonus int not null default 0;

create table if not exists public.ember_grants (
  grant_key  text primary key,
  couple_id  uuid not null references public.couples(id) on delete cascade,
  amount     int  not null check (amount > 0),
  created_at timestamptz not null default now()
);

alter table public.ember_grants enable row level security;

drop policy if exists "embers are readable by the couple" on public.ember_grants;
create policy "embers are readable by the couple" on public.ember_grants
for select using (public.is_couple_member(couple_id));

-- Writes go through security definer functions, not the client.

create table if not exists public.postcards (
  couple_id  uuid not null references public.couples(id) on delete cascade,
  date       date not null,
  line       text not null,
  keepsake   text not null default '',
  saved_by   uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (couple_id, date)
);

alter table public.postcards enable row level security;

drop policy if exists "postcards are readable by the couple" on public.postcards;
create policy "postcards are readable by the couple" on public.postcards
for select using (public.is_couple_member(couple_id));

drop policy if exists "partners can save a postcard" on public.postcards;
create policy "partners can save a postcard" on public.postcards
for insert with check (
  saved_by = auth.uid() and public.is_couple_member(couple_id)
);

create table if not exists public.promises (
  id           uuid primary key default gen_random_uuid(),
  couple_id    uuid not null references public.couples(id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 80),
  schedule     text not null default '',
  created_by   uuid not null references auth.users(id),
  created_at   timestamptz not null default now(),
  completed_at timestamptz
);

create index if not exists promises_couple_idx on public.promises (couple_id, created_at desc);

create table if not exists public.promise_proofs (
  promise_id uuid not null references public.promises(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  drop_id    uuid references public.drops(id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (promise_id, user_id)
);

alter table public.promises enable row level security;
alter table public.promise_proofs enable row level security;

drop policy if exists "promises are readable by the couple" on public.promises;
create policy "promises are readable by the couple" on public.promises
for select using (public.is_couple_member(couple_id));

drop policy if exists "proofs are readable by the couple" on public.promise_proofs;
create policy "proofs are readable by the couple" on public.promise_proofs
for select using (
  exists (
    select 1 from public.promises p
    where p.id = promise_proofs.promise_id
      and public.is_couple_member(p.couple_id)
  )
);

-- ─── Ember credit ────────────────────────────────────────────────────────────

create or replace function public.credit_ritual_embers()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_added    int := 0;
  v_inserted int := 0;
  v_both     boolean := false;
begin
  if new.submitted is not true then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.submitted is true then
    return new;
  end if;

  insert into public.loft_state (couple_id) values (new.couple_id)
  on conflict (couple_id) do nothing;

  insert into public.ember_grants (grant_key, couple_id, amount)
  values (
    'ritual:' || new.couple_id::text || ':' || new.date::text || ':' || new.user_id::text,
    new.couple_id,
    20
  )
  on conflict (grant_key) do nothing;
  get diagnostics v_inserted = row_count;
  v_added := v_added + (v_inserted * 20);

  select count(distinct user_id) >= 2 into v_both
  from public.entries
  where couple_id = new.couple_id and date = new.date and submitted = true;

  if v_both then
    insert into public.ember_grants (grant_key, couple_id, amount)
    values ('both:' || new.couple_id::text || ':' || new.date::text, new.couple_id, 20)
    on conflict (grant_key) do nothing;
    get diagnostics v_inserted = row_count;
    v_added := v_added + (v_inserted * 20);
  end if;

  if v_added > 0 then
    update public.loft_state
    set embers = embers + v_added, updated_at = now()
    where couple_id = new.couple_id;
  end if;
  return new;
end;
$function$;

drop trigger if exists entries_credit_embers on public.entries;
create trigger entries_credit_embers
  after insert or update of submitted on public.entries
  for each row execute function public.credit_ritual_embers();

-- ─── Market purchase ─────────────────────────────────────────────────────────

create or replace function public.purchase_decor(p_item_id text, p_slot text)
returns int
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_price int;
  v_balance int;
  v_decor jsonb;
  v_premium boolean;
  v_index int;
begin
  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    raise exception 'Pair with your partner first.' using errcode = 'P0001';
  end if;

  v_price := case p_item_id
    when 'rug-dusk' then 80
    when 'cushion' then 40
    when 'lamp-stool' then 150
    when 'moon-rug' then 120
    when 'star-chart' then 80
    when 'wool-hanging' then 60
    when 'window-plant' then 40
    when 'ink-jar' then 50
    when 'paper-star' then 70
    when 'moth-mobile' then 90
    when 'scarf' then 120
    when 'bell' then 40
    else null
  end;
  if v_price is null then
    raise exception 'That piece is not in the market.' using errcode = 'P0001';
  end if;

  v_index := case p_slot
    when 'floor-1' then 0 when 'floor-2' then 1 when 'floor-3' then 2 when 'floor-4' then 3
    when 'wall-1' then 4 when 'wall-2' then 5 when 'wall-3' then 6 when 'wall-4' then 7
    when 'sill-1' then 8 when 'sill-2' then 9
    when 'ceiling-1' then 10 when 'ceiling-2' then 11
    else null
  end;
  if v_index is null then
    raise exception 'That spot is not in the loft.' using errcode = 'P0001';
  end if;

  select coalesce(bool_or(p.is_subscribed), false) into v_premium
  from public.couple_members cm
  join public.profiles p on p.id = cm.user_id
  where cm.couple_id = v_couple;

  if v_index >= 8 and not v_premium then
    raise exception 'More slots are part of Lunara+. The piece stays earnable.' using errcode = 'P0001';
  end if;

  insert into public.loft_state (couple_id) values (v_couple)
  on conflict (couple_id) do nothing;

  select embers, decor into v_balance, v_decor
  from public.loft_state
  where couple_id = v_couple
  for update;

  if v_decor ? p_item_id or v_decor @> jsonb_build_object(p_slot, p_item_id)
     or exists (select 1 from jsonb_each_text(v_decor) e where e.value = p_item_id) then
    raise exception 'You already have that piece.' using errcode = 'P0001';
  end if;
  if v_balance < v_price then
    raise exception 'Not enough embers yet. They come from nights together.' using errcode = 'P0001';
  end if;

  update public.loft_state
  set embers = embers - v_price,
      decor = decor || jsonb_build_object(p_slot, p_item_id),
      updated_at = now()
  where couple_id = v_couple
  returning embers into v_balance;

  return v_balance;
end;
$function$;

-- ─── Unpair ──────────────────────────────────────────────────────────────────

create or replace function public.unpair_couple()
returns void
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_paid boolean;
begin
  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    raise exception 'You are not in a couple.' using errcode = 'P0001';
  end if;

  select coalesce(is_subscribed, false) into v_paid
  from public.profiles where id = auth.uid();

  if v_paid then
    update public.profiles
    set premium_cooldown_until = now() + interval '7 days'
    where id = auth.uid();
  end if;

  delete from public.couple_members where user_id = auth.uid() and couple_id = v_couple;
  update public.couples
  set member_count = greatest(member_count - 1, 0)
  where id = v_couple;
end;
$function$;

-- ─── join_couple, plus the cooldown ──────────────────────────────────────────

create or replace function public.join_couple(p_invite_code text, p_user_name text)
returns public.couples
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple public.couples;
  v_already int;
  v_elsewhere int;
  v_updated public.couples;
  v_blocked boolean;
begin
  select * into v_couple from public.couples where invite_code = upper(trim(p_invite_code));
  if not found then
    raise exception 'That invite code isn''t available. Ask your partner to check it.' using errcode = 'P0001';
  end if;

  select count(*) into v_already from public.couple_members where couple_id = v_couple.id and user_id = auth.uid();
  if v_already > 0 then
    return v_couple;
  end if;

  select (
    exists (
      select 1 from public.couple_members cm
      join public.profiles p on p.id = cm.user_id
      where cm.couple_id = v_couple.id
        and p.is_subscribed
        and p.premium_cooldown_until is not null
        and p.premium_cooldown_until > now()
    )
    or exists (
      select 1 from public.profiles p
      where p.id = auth.uid()
        and p.is_subscribed
        and p.premium_cooldown_until is not null
        and p.premium_cooldown_until > now()
    )
  ) into v_blocked;

  if v_blocked then
    raise exception 'A new partner can join after a short pause. Nothing you have kept is lost.' using errcode = 'P0001';
  end if;

  select count(*) into v_elsewhere from public.couple_members where user_id = auth.uid();
  if v_elsewhere > 0 then
    raise exception 'This invite code is no longer available.' using errcode = 'P0001';
  end if;

  update public.couples set member_count = member_count + 1
  where id = v_couple.id and member_count < 2
  returning * into v_updated;

  if not found then
    raise exception 'This invite code is no longer available.' using errcode = 'P0001';
  end if;

  insert into public.couple_members (couple_id, user_id, name) values (v_updated.id, auth.uid(), p_user_name);
  return v_updated;
end;
$function$;

-- ─── Promises ────────────────────────────────────────────────────────────────

create or replace function public.create_promise(p_title text, p_schedule text default '')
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
    raise exception 'One promise at a time is free. More is part of Lunara+.' using errcode = 'P0001';
  end if;

  insert into public.promises (couple_id, title, schedule, created_by)
  values (v_couple, v_title, left(coalesce(p_schedule, ''), 80), auth.uid())
  returning id into v_id;
  return v_id;
end;
$function$;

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
  v_inserted int;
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

    insert into public.loft_state (couple_id) values (v_couple)
    on conflict (couple_id) do nothing;

    insert into public.ember_grants (grant_key, couple_id, amount)
    values ('promise:' || p_promise::text, v_couple, 20)
    on conflict (grant_key) do nothing;
    get diagnostics v_inserted = row_count;

    if v_inserted > 0 then
      update public.loft_state
      set embers = embers + 20,
          glow_bonus = glow_bonus + 8,
          updated_at = now()
      where couple_id = v_couple;
    end if;

    return jsonb_build_object('complete', true);
  end if;

  return jsonb_build_object('complete', false);
end;
$function$;

revoke all on function public.purchase_decor(text, text) from public, anon;
revoke all on function public.unpair_couple() from public, anon;
revoke all on function public.create_promise(text, text) from public, anon;
revoke all on function public.prove_promise(uuid, uuid) from public, anon;
grant execute on function public.purchase_decor(text, text) to authenticated;
grant execute on function public.unpair_couple() to authenticated;
grant execute on function public.create_promise(text, text) to authenticated;
grant execute on function public.prove_promise(uuid, uuid) to authenticated;
