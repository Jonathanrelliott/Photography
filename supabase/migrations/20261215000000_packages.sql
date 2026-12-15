-- Admin-editable booking packages (Team Starter, Pro Package, Elite Package, ...).
-- Run once in the Supabase SQL editor. Safe to re-run.
create table if not exists public.packages (
  key          text primary key check (key ~ '^[a-z0-9-]+$'),
  name         text not null,
  category     text not null default 'team' check (category in ('team', 'individual')),
  price_cents  integer not null check (price_cents >= 50),
  credits      integer not null default 0 check (credits >= 0),
  description  text not null default '',
  features     text[] not null default '{}',
  highlight    boolean not null default false,
  sort_order   integer not null default 0,
  active       boolean not null default true,
  updated_at   timestamptz not null default now()
);

alter table public.packages enable row level security;

-- Anyone can read visible packages. Writes go through /api/packages with the service role.
drop policy if exists "packages are public" on public.packages;
create policy "packages are public" on public.packages
  for select using (active);

-- Seed with the current site packages (skips any that already exist).
insert into public.packages (key, name, category, price_cents, description, features, highlight, sort_order) values
  ('team-starter',    'Team Starter',    'team',       6500,  '90 minutes across the full team, with 10 downloads.',
    array['90 Minutes Game Coverage','10 Digital Photo Downloads','Full Team Coverage','Standard 5-Day Delivery'], false, 0),
  ('pro-package',     'Pro Package',     'team',       9500,  'Full game and full team coverage, the whole gallery, priority 3-day delivery.',
    array['Full Game Coverage','Full Gallery Download','Full Team Coverage','Priority 3-Day Delivery'], true, 1),
  ('elite-package',   'Elite Package',   'team',       19500, 'Up to three pool-play or bracket games for the full team, the whole tournament gallery.',
    array['Multi-Game Coverage Guaranteed for up to 3 Pool-Play/Bracket Games','Full Tournament Gallery Download','Full Team Coverage','Post-Tournament Delivery, 3 Days from Last Game'], false, 2),
  ('athlete-starter', 'Athlete Starter', 'individual', 5000,  '90 minutes focused on one athlete, with 10 downloads.',
    array['90 Minutes Game Coverage','10 Digital Photo Downloads','Single Athlete Focus','Standard 5-Day Delivery'], false, 3),
  ('athlete-package', 'Athlete Package', 'individual', 6500,  'Full game coverage focused on one athlete, priority 3-day delivery.',
    array['Full Game Coverage','Full Gallery Download','Single Athlete Focus','Priority 3-Day Delivery'], true, 4),
  ('athlete-elite',   'Athlete Elite',   'individual', 12000, 'Up to three pool-play or bracket games focused on one athlete, the whole tournament gallery.',
    array['Multi-Game Coverage Guaranteed for up to 3 Pool-Play/Bracket Games','Full Tournament Gallery Download','Single Athlete Focus','Post-Tournament Delivery, 3 Days from Last Game'], false, 5)
on conflict (key) do nothing;
