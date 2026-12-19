-- Flat waiting fee per leg (one loaded trip, pickup to drop-off), set per vehicle.
-- Not per minute: whether loading takes 20 minutes or 5 hours the driver gets this fee once per leg,
-- and it's included in the price the customer sees before booking. Set to 0 to switch off for a vehicle.
alter table public.vehicle_types
  add column if not exists waiting_fee_cents integer not null default 0 check (waiting_fee_cents >= 0);

update public.vehicle_types set waiting_fee_cents = case id
  when 'bakkie'    then 5000    -- R50
  when 'van'       then 7500    -- R75
  when 'flatbed'   then 10000   -- R100
  when 'furniture' then 15000   -- R150
  when 'tipper'    then 10000   -- R100
  when 'tow'       then 5000    -- R50
  else waiting_fee_cents end;

-- Busy-time pricing: when a booking is made in one of these windows, the whole price goes up by pct.
-- Only the highest matching rule applies (they don't stack). Times are South African time.
create table if not exists public.peak_rules (
  id          serial primary key,
  name        text not null,                 -- shown to customers, e.g. 'Month-end'
  pct         numeric not null check (pct > 0 and pct <= 100),
  weekdays    integer[],                     -- 0 = Sunday … 6 = Saturday; null = any day
  month_days  integer[],                     -- days of the month; null = any day
  from_time   time,                          -- null = all day
  to_time     time,                          -- may be earlier than from_time to wrap past midnight
  active      boolean not null default true
);

insert into public.peak_rules (name, pct, weekdays, month_days, from_time, to_time)
select * from (values
  ('Weekend',    10, array[0, 6],          null::integer[],                          null::time, null::time),
  ('Month-end',  15, null::integer[],      array[25, 26, 27, 28, 29, 30, 31, 1],     null::time, null::time),
  ('After hours',20, null::integer[],      null::integer[],                          '18:00'::time, '06:00'::time)
) v(name, pct, weekdays, month_days, from_time, to_time)
where not exists (select 1 from public.peak_rules);

alter table public.peak_rules enable row level security;
create policy "anyone signed in reads peak rules" on public.peak_rules for select to authenticated using (true);
revoke insert, update, delete on public.peak_rules from authenticated;

-- What each booking was charged, for receipts and the driver's breakdown.
alter table public.bookings
  add column if not exists waiting_fee_cents integer not null default 0 check (waiting_fee_cents >= 0),
  add column if not exists peak_pct numeric not null default 0,
  add column if not exists peak_name text;
