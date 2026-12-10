-- Lantern Loft: shared economy notes and the premium cooldown.
--
-- Embers and decor also live on device so a missing migration does not block
-- the loft. This table is the couple-shared copy. The cooldown stops a
-- purchaser from covering a new partner for 7 days after an unpair.
-- The purchaser's own profiles.is_subscribed is not cleared here.

alter table public.profiles
  add column if not exists premium_cooldown_until timestamptz;

create table if not exists public.loft_state (
  couple_id   uuid primary key references public.couples(id) on delete cascade,
  fox_name    text not null default '',
  embers      int  not null default 0,
  decor       jsonb not null default '{}'::jsonb,
  updated_at  timestamptz not null default now()
);

alter table public.loft_state enable row level security;

drop policy if exists "loft is readable by the couple" on public.loft_state;
create policy "loft is readable by the couple" on public.loft_state
for select using (public.is_couple_member(couple_id));

drop policy if exists "partners can write the loft" on public.loft_state;
create policy "partners can write the loft" on public.loft_state
for insert with check (public.is_couple_member(couple_id));

drop policy if exists "partners can update the loft" on public.loft_state;
create policy "partners can update the loft" on public.loft_state
for update using (public.is_couple_member(couple_id))
with check (public.is_couple_member(couple_id));

comment on column public.profiles.premium_cooldown_until is
  'Until this time the profile cannot cover a new partner. Set when a couple unpairs. The purchaser keeps their own subscription.';
