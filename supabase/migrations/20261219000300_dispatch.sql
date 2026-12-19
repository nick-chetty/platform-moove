-- On-demand dispatch, like Uber: a new request is offered to ONE driver at a time,
-- the nearest free one to the pickup. They get `offer_seconds` to accept; if they
-- decline, ignore it or hand the job back, it moves to the next nearest driver.
-- A request nobody is free for waits and is offered as soon as someone suitable is.

alter table public.settings
  add column if not exists offer_seconds integer not null default 25 check (offer_seconds between 10 and 120),
  add column if not exists location_fresh_min integer not null default 3 check (location_fresh_min between 1 and 30);

alter table public.bookings
  add column if not exists offered_to uuid references public.drivers (id) on delete set null,
  add column if not exists offer_expires_at timestamptz,
  add column if not exists declined_by uuid[] not null default '{}';

create index if not exists bookings_offered_to_idx on public.bookings (offered_to) where status = 'requested';

-- Straight-line distance in km.
create or replace function public.km_between(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable as $$
  select 2 * 6371 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ))
$$;

-- The nearest free, approved, online driver with the right vehicle, inside the search radius.
create or replace function public.pick_driver(p_vehicle text, p_lat double precision, p_lng double precision, p_exclude uuid[])
returns uuid language sql stable security definer set search_path = public as $$
  select d.id
    from public.drivers d, public.settings s
   where s.id = 1
     and d.status = 'approved' and d.online and d.vehicle_type = p_vehicle
     and d.lat is not null and d.location_at > now() - make_interval(mins => s.location_fresh_min)
     and not (d.id = any (coalesce(p_exclude, '{}')))
     and not exists (select 1 from public.bookings b
                      where b.driver_id = d.id and b.status in ('accepted', 'arrived', 'loading', 'in_transit'))
     and not exists (select 1 from public.bookings b
                      where b.offered_to = d.id and b.status = 'requested' and b.offer_expires_at > now())
     and public.km_between(p_lat, p_lng, d.lat, d.lng) <= s.search_radius_km
   order by public.km_between(p_lat, p_lng, d.lat, d.lng)
   limit 1
$$;

-- Whenever a booking becomes a request (new, paid, or handed back), offer it to the nearest driver.
create or replace function public.bookings_dispatch()
returns trigger language plpgsql security definer set search_path = public as $$
declare secs integer;
begin
  if new.status = 'requested' and (tg_op = 'INSERT' or old.status is distinct from 'requested') then
    select offer_seconds into secs from public.settings where id = 1;
    new.offered_to := public.pick_driver(new.vehicle_type, new.pickup_lat, new.pickup_lng, new.declined_by);
    new.offer_expires_at := case when new.offered_to is null then null else now() + make_interval(secs => secs) end;
  elsif new.status <> 'requested' then
    new.offered_to := null;
    new.offer_expires_at := null;
  end if;
  return new;
end $$;

drop trigger if exists bookings_dispatch on public.bookings;
create trigger bookings_dispatch before insert or update of status on public.bookings
  for each row execute function public.bookings_dispatch();

-- Move a request on: the current driver (if any) is skipped from now on, the next nearest gets it.
create or replace function public.next_offer(p_booking uuid)
returns uuid language plpgsql security definer set search_path = public as $$
declare b public.bookings; nxt uuid; secs integer;
begin
  select * into b from public.bookings where id = p_booking and status = 'requested' for update;
  if b.id is null then return null; end if;
  if b.offered_to is not null then b.declined_by := array_append(b.declined_by, b.offered_to); end if;
  nxt := public.pick_driver(b.vehicle_type, b.pickup_lat, b.pickup_lng, b.declined_by);
  select offer_seconds into secs from public.settings where id = 1;
  update public.bookings
     set declined_by = b.declined_by,
         offered_to = nxt,
         offer_expires_at = case when nxt is null then null else now() + make_interval(secs => secs) end
   where id = b.id;
  return nxt;
end $$;

-- Driver says no to the job they were offered.
create or replace function public.decline_booking(p_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
begin
  if not exists (select 1 from public.bookings where id = p_booking and status = 'requested' and offered_to = auth.uid()) then
    raise exception 'This job is no longer offered to you';
  end if;
  perform public.next_offer(p_booking);
end $$;

-- Runs every few seconds: moves on offers that timed out and offers waiting requests to drivers who became free.
create or replace function public.dispatch_tick()
returns integer language plpgsql security definer set search_path = public as $$
declare r record; n integer := 0;
begin
  for r in select id from public.bookings
            where status = 'requested' and (offered_to is null or offer_expires_at < now())
            order by created_at
  loop
    perform public.next_offer(r.id);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Only the driver a request is offered to can see it.
drop policy if exists "customers, assigned drivers, eligible drivers, admins" on public.bookings;
create policy "customers, assigned drivers, offered driver, admins" on public.bookings for select to authenticated
  using (
    customer_id = auth.uid()
    or driver_id = auth.uid()
    or public.is_admin()
    or (status = 'requested' and offered_to = auth.uid())
  );

-- Accepting now needs a live offer to you (a few seconds' grace for slow networks).
create or replace function public.accept_booking(p_booking uuid)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare d public.drivers; b public.bookings;
begin
  select * into d from public.drivers where id = auth.uid();
  if d.id is null or d.status <> 'approved' then
    raise exception 'Your driver account is not approved yet';
  end if;
  if not d.online then raise exception 'Go online to accept jobs'; end if;
  if exists (select 1 from public.bookings
             where driver_id = d.id and status in ('accepted', 'arrived', 'loading', 'in_transit')) then
    raise exception 'Finish your current job first';
  end if;

  update public.bookings
     set driver_id = d.id, status = 'accepted', accepted_at = now()
   where id = p_booking and status = 'requested' and vehicle_type = d.vehicle_type
     and offered_to = d.id and offer_expires_at > now() - interval '5 seconds'
  returning * into b;

  if b.id is null then raise exception 'This job has gone to another driver'; end if;
  return b;
end $$;

-- Handing a job back skips you for it and offers it to the next nearest driver.
create or replace function public.release_booking(p_booking uuid)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  update public.bookings
     set status = 'requested', driver_id = null, accepted_at = null,
         declined_by = array_append(declined_by, auth.uid())
   where id = p_booking and driver_id = auth.uid() and status in ('accepted', 'arrived')
  returning * into b;
  if b.id is null then raise exception 'You can only hand back a job before loading starts'; end if;
  return b;
end $$;

-- Going online picks up any request that was waiting for a free driver.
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
  if not p_online then
    -- Pass on anything currently offered to me.
    perform public.next_offer(b.id) from public.bookings b where b.status = 'requested' and b.offered_to = d.id;
  end if;
  return d;
end $$;

revoke execute on function public.km_between(double precision, double precision, double precision, double precision),
  public.pick_driver(text, double precision, double precision, uuid[]),
  public.next_offer(uuid), public.dispatch_tick() from public, anon, authenticated;
grant execute on function public.decline_booking(uuid) to authenticated;
