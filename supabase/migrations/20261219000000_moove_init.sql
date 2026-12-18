-- ============================================================
-- Moove: core schema
-- Customers book vehicles; drivers accept and complete mooves.
-- Money is stored in cents (ZAR). All writes to bookings and
-- money tables go through functions, never straight from the app.
-- ============================================================

create extension if not exists pgcrypto;

-- ---------- Profiles (one per signed-in user) ----------
create table public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  full_name   text,
  email       text,
  phone       text,
  push_token  text,
  is_admin    boolean not null default false,
  created_at  timestamptz not null default now()
);

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, phone, email)
  values (new.id, new.phone, new.email)
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false)
$$;

-- ---------- Vehicle types & pricing (edit prices here, no app update needed) ----------
create table public.vehicle_types (
  id            text primary key,
  name          text not null,
  blurb         text,
  fits          text,
  icon          text not null,
  capacity      numeric not null,
  furniture     boolean not null,
  bulk          boolean not null,
  base_cents    integer not null check (base_cents >= 0),
  per_km_cents  integer not null check (per_km_cents >= 0),
  sort          integer not null default 0,
  active        boolean not null default true
);

insert into public.vehicle_types (id, name, blurb, fits, icon, capacity, furniture, bulk, base_cents, per_km_cents, sort) values
  ('bakkie',    'Bakkie',          '1-ton, a few big items',      'Couch, fridge or a few boxes', 'car-pickup',    5,  true,  true,  25000, 1200, 1),
  ('van',       'Panel van',       'Covered, keeps it dry',       'Bedroom or student move',      'van-utility',   9,  true,  false, 38000, 1500, 2),
  ('flatbed',   'Flatbed',         'Long and awkward loads',      'Long items, planks, sheds',    'truck-flatbed', 14, true,  true,  62000, 1900, 3),
  ('furniture', 'Furniture truck', '4-ton, a full house move',    'Full house move',              'truck',         24, true,  false, 78000, 2200, 4),
  ('tipper',    'Tipper truck',    'Rubble, sand, garden refuse', 'Rubble, sand, garden refuse',  'dump-truck',    36, false, true,  95000, 2500, 5);

create table public.settings (
  id                 integer primary key default 1 check (id = 1),
  platform_fee_pct   numeric not null default 20 check (platform_fee_pct between 0 and 100),
  helper_cents       integer not null default 15000,
  min_fare_cents     integer not null default 25000,
  search_radius_km   numeric not null default 30,
  request_expiry_min integer not null default 15
);
insert into public.settings default values;

-- ---------- Drivers ----------
create type public.driver_status as enum ('pending', 'approved', 'suspended');

create table public.drivers (
  id                       uuid primary key references public.profiles (id) on delete cascade,
  vehicle_type             text not null references public.vehicle_types (id),
  plate                    text not null check (length(plate) between 3 and 15),
  status                   public.driver_status not null default 'pending',
  online                   boolean not null default false,
  lat                      double precision,
  lng                      double precision,
  heading                  double precision,
  location_at              timestamptz,
  rating                   numeric not null default 5,
  rating_count             integer not null default 0,
  docs                     jsonb not null default '{}'::jsonb,
  paystack_recipient_code  text,
  bank_name                text,
  account_last4            text,
  created_at               timestamptz not null default now()
);

-- New or edited driver records always need (re)approval unless an admin makes the change.
create or replace function public.drivers_guard()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if public.is_admin() or auth.uid() is null then
    return new;
  end if;
  if tg_op = 'INSERT' then
    new.status := 'pending';
    new.online := false;
    new.rating := 5;
    new.rating_count := 0;
    new.paystack_recipient_code := null;
    new.bank_name := null;
    new.account_last4 := null;
  elsif new.vehicle_type is distinct from old.vehicle_type or new.plate is distinct from old.plate then
    new.status := 'pending';
    new.online := false;
  end if;
  return new;
end $$;

create trigger drivers_guard before insert or update on public.drivers
  for each row execute function public.drivers_guard();

-- ---------- Bookings ----------
create type public.booking_status as enum (
  'awaiting_payment', 'requested', 'accepted', 'arrived', 'loading',
  'in_transit', 'delivered', 'cancelled', 'expired'
);

create table public.bookings (
  id                   uuid primary key default gen_random_uuid(),
  customer_id          uuid not null references public.profiles (id),
  driver_id            uuid references public.drivers (id),
  status               public.booking_status not null default 'requested',
  vehicle_type         text not null references public.vehicle_types (id),
  pickup_address       text not null,
  pickup_lat           double precision not null,
  pickup_lng           double precision not null,
  dropoff_address      text not null,
  dropoff_lat          double precision not null,
  dropoff_lng          double precision not null,
  distance_km          numeric not null,
  duration_min         integer not null,
  route_polyline       text,
  items                jsonb not null default '{}'::jsonb,
  helpers              integer not null default 0 check (helpers between 0 and 4),
  note                 text check (length(note) <= 500),
  price_cents          integer not null check (price_cents > 0),
  driver_payout_cents  integer not null check (driver_payout_cents >= 0),
  payment_method       text not null check (payment_method in ('cash', 'card')),
  payment_status       text not null default 'unpaid'
                         check (payment_status in ('unpaid', 'paid', 'refund_pending', 'refunded')),
  paystack_reference   text unique,
  paystack_auth_url    text,
  customer_rating      integer check (customer_rating between 1 and 5),
  cancelled_by         text check (cancelled_by in ('customer', 'driver', 'admin', 'system')),
  created_at           timestamptz not null default now(),
  accepted_at          timestamptz,
  delivered_at         timestamptz,
  cancelled_at         timestamptz
);

create index bookings_open_idx on public.bookings (status, vehicle_type) where status = 'requested';
create index bookings_customer_idx on public.bookings (customer_id, created_at desc);
create index bookings_driver_idx on public.bookings (driver_id, created_at desc);

-- One live moove per customer and per driver at a time.
create unique index one_live_booking_per_customer on public.bookings (customer_id)
  where status in ('awaiting_payment', 'requested', 'accepted', 'arrived', 'loading', 'in_transit');
create unique index one_live_job_per_driver on public.bookings (driver_id)
  where status in ('accepted', 'arrived', 'loading', 'in_transit');

-- ---------- Driver money ledger ----------
-- Balance = what Moove owes the driver (negative = driver owes Moove, e.g. cash-trip commission).
create table public.ledger (
  id                      bigserial primary key,
  driver_id               uuid not null references public.drivers (id),
  booking_id              uuid references public.bookings (id),
  kind                    text not null check (kind in ('trip_earning', 'cash_commission', 'payout', 'adjustment')),
  amount_cents            integer not null,
  note                    text,
  paystack_transfer_code  text,
  created_at              timestamptz not null default now()
);
create index ledger_driver_idx on public.ledger (driver_id, created_at desc);
create unique index ledger_one_entry_per_trip on public.ledger (booking_id, kind)
  where kind in ('trip_earning', 'cash_commission');

-- ============================================================
-- Helper checks (security definer so policies don't recurse)
-- ============================================================
create or replace function public.shares_booking_with(other uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.bookings b
    where (
        b.status in ('accepted', 'arrived', 'loading', 'in_transit')
        or (b.status = 'delivered' and b.delivered_at > now() - interval '1 day')
      )
      and (
        (b.customer_id = auth.uid() and b.driver_id = other)
        or (b.driver_id = auth.uid() and b.customer_id = other)
      )
  )
$$;

create or replace function public.can_take(vt text)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.drivers d
    where d.id = auth.uid() and d.status = 'approved' and d.online and d.vehicle_type = vt
  )
$$;

-- ============================================================
-- Row level security
-- ============================================================
alter table public.profiles      enable row level security;
alter table public.vehicle_types enable row level security;
alter table public.settings      enable row level security;
alter table public.drivers       enable row level security;
alter table public.bookings      enable row level security;
alter table public.ledger        enable row level security;

create policy "read own or related profile" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.shares_booking_with(id));
create policy "update own profile" on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "anyone signed in reads vehicle types" on public.vehicle_types for select to authenticated using (true);
create policy "anyone signed in reads settings" on public.settings for select to authenticated using (true);

create policy "read own, assigned or any as admin" on public.drivers for select to authenticated
  using (id = auth.uid() or public.is_admin() or public.shares_booking_with(id));
create policy "register self as driver" on public.drivers for insert to authenticated
  with check (id = auth.uid());
create policy "edit own driver record" on public.drivers for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

create policy "customers, assigned drivers, eligible drivers, admins" on public.bookings for select to authenticated
  using (
    customer_id = auth.uid()
    or driver_id = auth.uid()
    or public.is_admin()
    or (status = 'requested' and public.can_take(vehicle_type))
  );

create policy "drivers read own ledger" on public.ledger for select to authenticated
  using (driver_id = auth.uid() or public.is_admin());

-- Column-level permissions: the app may only change these fields directly.
revoke all on all tables in schema public from anon;
revoke insert, update, delete on public.profiles, public.vehicle_types, public.settings,
  public.drivers, public.bookings, public.ledger from authenticated;
grant update (full_name, email, push_token) on public.profiles to authenticated;
grant insert (id, vehicle_type, plate, docs) on public.drivers to authenticated;
grant update (vehicle_type, plate, docs) on public.drivers to authenticated;

-- ============================================================
-- App actions (RPC). Each checks who is calling.
-- ============================================================

-- Driver goes online/offline.
create or replace function public.set_online(p_online boolean)
returns public.drivers language plpgsql security definer set search_path = public as $$
declare d public.drivers;
begin
  select * into d from public.drivers where id = auth.uid();
  if d.id is null then raise exception 'You are not registered as a driver'; end if;
  if p_online and d.status <> 'approved' then
    raise exception 'Your driver account is still waiting for approval';
  end if;
  update public.drivers set online = p_online where id = d.id returning * into d;
  return d;
end $$;

-- Driver location ping (every few seconds while online).
create or replace function public.update_location(p_lat double precision, p_lng double precision, p_heading double precision default null)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_lat not between -90 and 90 or p_lng not between -180 and 180 then
    raise exception 'Invalid location';
  end if;
  update public.drivers
     set lat = p_lat, lng = p_lng, heading = p_heading, location_at = now()
   where id = auth.uid();
end $$;

-- Driver accepts a request. First driver wins.
create or replace function public.accept_booking(p_booking uuid)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare d public.drivers; b public.bookings;
begin
  select * into d from public.drivers where id = auth.uid();
  if d.id is null or d.status <> 'approved' then
    raise exception 'Your driver account is not approved yet';
  end if;
  if not d.online then raise exception 'Go online to accept mooves'; end if;
  if exists (select 1 from public.bookings
             where driver_id = d.id and status in ('accepted', 'arrived', 'loading', 'in_transit')) then
    raise exception 'Finish your current moove first';
  end if;

  update public.bookings
     set driver_id = d.id, status = 'accepted', accepted_at = now()
   where id = p_booking and status = 'requested' and vehicle_type = d.vehicle_type
  returning * into b;

  if b.id is null then raise exception 'This moove was already taken'; end if;
  return b;
end $$;

-- Driver moves the job forward: accepted → arrived → loading → in_transit → delivered.
create or replace function public.advance_booking(p_booking uuid, p_status public.booking_status)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare b public.bookings; expected public.booking_status;
begin
  select * into b from public.bookings where id = p_booking and driver_id = auth.uid() for update;
  if b.id is null then raise exception 'This is not your moove'; end if;

  expected := case b.status
    when 'accepted'   then 'arrived'::public.booking_status
    when 'arrived'    then 'loading'::public.booking_status
    when 'loading'    then 'in_transit'::public.booking_status
    when 'in_transit' then 'delivered'::public.booking_status
  end;
  if expected is null or expected <> p_status then
    raise exception 'Cannot go from % to %', b.status, p_status;
  end if;

  update public.bookings
     set status = p_status,
         delivered_at = case when p_status = 'delivered' then now() else delivered_at end,
         payment_status = case when p_status = 'delivered' and payment_method = 'cash' then 'paid' else payment_status end
   where id = b.id
  returning * into b;

  if p_status = 'delivered' then
    if b.payment_method = 'card' then
      -- Moove collected the money; owe the driver their share.
      insert into public.ledger (driver_id, booking_id, kind, amount_cents, note)
      values (b.driver_id, b.id, 'trip_earning', b.driver_payout_cents, 'Card moove');
    else
      -- Driver collected cash; driver owes Moove the platform fee.
      insert into public.ledger (driver_id, booking_id, kind, amount_cents, note)
      values (b.driver_id, b.id, 'cash_commission', -(b.price_cents - b.driver_payout_cents), 'Moove fee on cash moove');
    end if;
  end if;
  return b;
end $$;

-- Driver hands a job back before loading; it goes back out to other drivers.
create or replace function public.release_booking(p_booking uuid)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  update public.bookings
     set status = 'requested', driver_id = null, accepted_at = null
   where id = p_booking and driver_id = auth.uid() and status in ('accepted', 'arrived')
  returning * into b;
  if b.id is null then raise exception 'You can only hand back a moove before loading starts'; end if;
  return b;
end $$;

-- Customer rates the driver after delivery.
create or replace function public.rate_booking(p_booking uuid, p_rating integer)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  if p_rating not between 1 and 5 then raise exception 'Rating must be 1 to 5'; end if;
  update public.bookings set customer_rating = p_rating
   where id = p_booking and customer_id = auth.uid() and status = 'delivered' and customer_rating is null
  returning * into b;
  if b.id is null then raise exception 'This moove cannot be rated'; end if;

  update public.drivers
     set rating = round(((rating * rating_count) + p_rating) / (rating_count + 1)::numeric, 2),
         rating_count = rating_count + 1
   where id = b.driver_id;
  return b;
end $$;

-- Driver's current balance in cents.
create or replace function public.driver_balance()
returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(amount_cents), 0)::integer from public.ledger where driver_id = auth.uid()
$$;

-- ---------- Admin ----------
create or replace function public.admin_set_driver_status(p_driver uuid, p_status public.driver_status)
returns public.drivers language plpgsql security definer set search_path = public as $$
declare d public.drivers;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  update public.drivers
     set status = p_status,
         online = case when p_status = 'approved' then online else false end
   where id = p_driver
  returning * into d;
  return d;
end $$;

create or replace function public.admin_driver_overview()
returns table (
  driver_id uuid, full_name text, phone text, vehicle_type text, plate text,
  status public.driver_status, online boolean, rating numeric, docs jsonb,
  bank_name text, account_last4 text, has_recipient boolean, balance_cents integer, created_at timestamptz
) language plpgsql stable security definer set search_path = public as $$
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  return query
    select d.id, p.full_name, p.phone, d.vehicle_type, d.plate, d.status, d.online, d.rating, d.docs,
           d.bank_name, d.account_last4, d.paystack_recipient_code is not null,
           coalesce((select sum(l.amount_cents) from public.ledger l where l.driver_id = d.id), 0)::integer,
           d.created_at
      from public.drivers d join public.profiles p on p.id = d.id
     order by (d.status = 'pending') desc, d.created_at desc;
end $$;

-- ---------- Housekeeping: expire requests nobody accepted ----------
create or replace function public.expire_stale_bookings()
returns integer language plpgsql security definer set search_path = public as $$
declare n integer;
begin
  with s as (select request_expiry_min from public.settings where id = 1),
  upd as (
    update public.bookings b
       set status = 'expired', cancelled_at = now(), cancelled_by = 'system',
           payment_status = case when b.payment_status = 'paid' then 'refund_pending' else b.payment_status end
      from s
     where (b.status = 'requested' and b.created_at < now() - make_interval(mins => s.request_expiry_min))
        or (b.status = 'awaiting_payment' and b.created_at < now() - interval '30 minutes')
    returning 1
  )
  select count(*) into n from upd;
  return n;
end $$;

revoke execute on all functions in schema public from public, anon;
grant execute on function
  public.set_online(boolean),
  public.update_location(double precision, double precision, double precision),
  public.accept_booking(uuid),
  public.advance_booking(uuid, public.booking_status),
  public.release_booking(uuid),
  public.rate_booking(uuid, integer),
  public.driver_balance(),
  public.admin_set_driver_status(uuid, public.driver_status),
  public.admin_driver_overview(),
  public.is_admin(),
  public.shares_booking_with(uuid),   -- used inside row-level policies
  public.can_take(text)
to authenticated;

-- ============================================================
-- Realtime: the app listens to booking and driver changes
-- ============================================================
alter publication supabase_realtime add table public.bookings, public.drivers;

-- ============================================================
-- Storage: private bucket for driver documents, one folder per driver
-- ============================================================
insert into storage.buckets (id, name, public) values ('driver-docs', 'driver-docs', false)
on conflict (id) do nothing;

create policy "drivers upload own docs" on storage.objects for insert to authenticated
  with check (bucket_id = 'driver-docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "drivers replace own docs" on storage.objects for update to authenticated
  using (bucket_id = 'driver-docs' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "drivers and admins read docs" on storage.objects for select to authenticated
  using (bucket_id = 'driver-docs' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
