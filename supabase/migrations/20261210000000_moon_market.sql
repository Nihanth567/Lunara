-- Moon Market.
--
-- Stones are the only thing a couple spends. They earn one when both have
-- answered a night, and two when that night is a full moon. Nothing else
-- pays stones. The grant is one row per couple per night, so a second
-- submit cannot add more. A purchase is one row per couple per item, so
-- buying it again does not charge again.
--
-- Members may read their own grants and purchases. Writes go through the
-- functions below. The catalog is readable by any signed-in person and
-- has no client write path, so a price cannot be chosen on the phone.
-- Plus may open the winter set. It does not change the nightly question.

create table if not exists public.market_catalog (
  item_id text primary key,
  price int not null check (price between 3 and 20),
  plus_only boolean not null default false
);

insert into public.market_catalog (item_id, price, plus_only) values
  ('scarf', 3, false),
  ('flower-crown', 6, false),
  ('tiny-lantern', 8, false),
  ('moon-ribbon', 7, false),
  ('shell', 3, false),
  ('pebbles', 4, false),
  ('shore-lantern', 5, false),
  ('kelp', 6, false),
  ('fireflies', 10, false),
  ('window', 12, false),
  ('dock', 14, false),
  ('shooting-star', 8, false),
  ('aurora', 16, false),
  ('first-constellation', 20, false),
  ('winter-scarf', 5, true),
  ('snow-light', 8, true),
  ('winter-sky', 12, true)
on conflict (item_id) do nothing;

alter table public.market_catalog enable row level security;

drop policy if exists "the catalog is readable" on public.market_catalog;
create policy "the catalog is readable" on public.market_catalog
for select to authenticated using (true);

create table if not exists public.stone_grants (
  couple_id uuid not null references public.couples(id) on delete cascade,
  night_date date not null,
  amount int not null check (amount in (1, 2)),
  created_at timestamptz not null default now(),
  primary key (couple_id, night_date)
);

alter table public.stone_grants enable row level security;

drop policy if exists "stones are readable by the couple" on public.stone_grants;
create policy "stones are readable by the couple" on public.stone_grants
for select using (public.is_couple_member(couple_id));

create table if not exists public.market_purchases (
  couple_id uuid not null references public.couples(id) on delete cascade,
  item_id text not null references public.market_catalog(item_id),
  price int not null check (price > 0),
  purchased_by uuid not null references auth.users(id),
  created_at timestamptz not null default now(),
  primary key (couple_id, item_id)
);

alter table public.market_purchases enable row level security;

drop policy if exists "purchases are readable by the couple" on public.market_purchases;
create policy "purchases are readable by the couple" on public.market_purchases
for select using (public.is_couple_member(couple_id));

-- Same synodic month as lib/moonPhase.ts. Noon UTC stands in for the night.
create or replace function public.night_stone_amount(p_date date)
returns int
language plpgsql
immutable
as $function$
declare
  epoch_ms double precision := extract(epoch from timestamptz '2000-01-06 18:14:00+00') * 1000;
  at_ms double precision := extract(epoch from ((p_date::timestamp + interval '12 hours') at time zone 'UTC')) * 1000;
  synodic double precision := 29.530588853;
  days double precision;
  fraction double precision;
  delta double precision;
begin
  days := (at_ms - epoch_ms) / 86400000;
  fraction := days - floor(days / synodic) * synodic;
  fraction := fraction / synodic;
  if fraction < 0 then
    fraction := fraction + 1;
  end if;
  delta := 0.5 - fraction;
  if delta > 0.5 then delta := delta - 1; end if;
  if delta < -0.5 then delta := delta + 1; end if;
  if abs(delta * synodic) <= 1 then
    return 2;
  end if;
  return 1;
end;
$function$;

create or replace function public.grant_shared_stones()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_both boolean;
begin
  if new.submitted is not true then
    return new;
  end if;
  select count(distinct user_id) >= 2 into v_both
  from public.entries
  where couple_id = new.couple_id and date = new.date and submitted = true;
  if not v_both then
    return new;
  end if;
  insert into public.stone_grants (couple_id, night_date, amount)
  values (new.couple_id, new.date, public.night_stone_amount(new.date))
  on conflict (couple_id, night_date) do nothing;
  return new;
end;
$function$;

drop trigger if exists entries_grant_stones on public.entries;
create trigger entries_grant_stones
  after insert or update of submitted on public.entries
  for each row execute function public.grant_shared_stones();

create or replace function public.market_balance(p_couple uuid)
returns int
language sql
stable
security definer
set search_path to 'public'
as $function$
  select coalesce((select sum(amount) from public.stone_grants where couple_id = p_couple), 0)
       - coalesce((select sum(price) from public.market_purchases where couple_id = p_couple), 0);
$function$;

create or replace function public.market_state()
returns jsonb
language plpgsql
stable
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
begin
  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    return jsonb_build_object('balance', 0, 'owned', '[]'::jsonb, 'purchases', '[]'::jsonb);
  end if;
  return jsonb_build_object(
    'balance', public.market_balance(v_couple),
    'owned', coalesce((
      select jsonb_agg(item_id) from public.market_purchases where couple_id = v_couple
    ), '[]'::jsonb),
    'purchases', coalesce((
      select jsonb_agg(jsonb_build_object(
        'item_id', item_id,
        'by', purchased_by,
        'at', created_at
      ) order by created_at desc)
      from public.market_purchases
      where couple_id = v_couple
    ), '[]'::jsonb)
  );
end;
$function$;

create or replace function public.purchase_market_item(p_item_id text)
returns jsonb
language plpgsql
security definer
set search_path to 'public'
as $function$
declare
  v_couple uuid;
  v_price int;
  v_plus_only boolean;
  v_premium boolean;
  v_balance int;
begin
  if auth.uid() is null then
    raise exception 'Sign in first.' using errcode = 'P0001';
  end if;
  select couple_id into v_couple from public.couple_members where user_id = auth.uid();
  if v_couple is null then
    raise exception 'Pair with your partner first.' using errcode = 'P0001';
  end if;

  select price, plus_only into v_price, v_plus_only
  from public.market_catalog where item_id = p_item_id;
  if v_price is null then
    return jsonb_build_object('ok', false, 'reason', 'unknown', 'balance', public.market_balance(v_couple));
  end if;

  if exists (
    select 1 from public.market_purchases
    where couple_id = v_couple and item_id = p_item_id
  ) then
    return jsonb_build_object('ok', true, 'already', true, 'balance', public.market_balance(v_couple));
  end if;

  if v_plus_only then
    select coalesce(bool_or(p.is_subscribed), false) into v_premium
    from public.couple_members cm
    join public.profiles p on p.id = cm.user_id
    where cm.couple_id = v_couple;
    if not v_premium then
      return jsonb_build_object('ok', false, 'reason', 'plus', 'balance', public.market_balance(v_couple));
    end if;
  end if;

  v_balance := public.market_balance(v_couple);
  if v_balance < v_price then
    return jsonb_build_object('ok', false, 'reason', 'short', 'balance', v_balance);
  end if;

  insert into public.market_purchases (couple_id, item_id, price, purchased_by)
  values (v_couple, p_item_id, v_price, auth.uid());

  return jsonb_build_object('ok', true, 'already', false, 'balance', public.market_balance(v_couple));
end;
$function$;

revoke all on function public.market_state() from public, anon;
revoke all on function public.purchase_market_item(text) from public, anon;
grant execute on function public.market_state() to authenticated;
grant execute on function public.purchase_market_item(text) to authenticated;
