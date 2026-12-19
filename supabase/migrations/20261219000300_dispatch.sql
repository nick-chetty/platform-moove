-- On-demand dispatch. Customers hate waiting, so:
--  * before booking, the app only offers vehicles with a free driver nearby (see availability());
--  * a new request goes to the `offer_batch` nearest free drivers AT ONCE; first to accept wins;
--  * the search starts close to the pickup and widens every `widen_every_s` seconds up to search_radius_km;
--  * anyone who declines, ignores the offer or hands the job back is skipped and the next nearest are asked;
--  * if nobody takes it within request_expiry_min (3 by default) it expires and card payments are refunded.

alter table public.settings
  add column if not exists offer_seconds integer not null default 20 check (offer_seconds between 10 and 120),
  add column if not exists offer_batch integer not null default 3 check (offer_batch between 1 and 10),
  add column if not exists start_radius_km numeric not null default 8 check (start_radius_km > 0),
  add column if not exists widen_every_s integer not null default 20 check (widen_every_s between 5 and 300),
  add column if not exists location_fresh_min integer not null default 3 check (location_fresh_min between 1 and 30);
update public.settings set request_expiry_min = 3 where id = 1 and request_expiry_min = 15;
alter table public.settings alter column request_expiry_min set default 3;

alter table public.bookings
  add column if not exists requested_at timestamptz,
  add column if not exists offered_to uuid[] not null default '{}',
  add column if not exists offer_expires_at timestamptz,
  add column if not exists declined_by uuid[] not null default '{}';

create index if not exists bookings_offered_to_idx on public.bookings using gin (offered_to) where status = 'requested';

-- Straight-line distance in km.
create or replace function public.km_between(lat1 double precision, lng1 double precision, lat2 double precision, lng2 double precision)
returns double precision language sql immutable as $$
  select 2 * 6371 * asin(sqrt(
    power(sin(radians(lat2 - lat1) / 2), 2) +
    cos(radians(lat1)) * cos(radians(lat2)) * power(sin(radians(lng2 - lng1) / 2), 2)
  ))
$$;

-- Approved, online, recently located drivers who aren't on a job or looking at another offer.
create or replace function public.free_drivers()
returns setof public.drivers language sql stable security definer set search_path = public as $$
  select d.*
    from public.drivers d, public.settings s
   where s.id = 1
     and d.status = 'approved' and d.online
     and d.lat is not null and d.location_at > now() - make_interval(mins => s.location_fresh_min)
     and not exists (select 1 from public.bookings b
                      where b.driver_id = d.id and b.status in ('accepted', 'arrived', 'loading', 'in_transit'))
     and not exists (select 1 from public.bookings b
                      where d.id = any (b.offered_to) and b.status = 'requested' and b.offer_expires_at > now())
$$;

-- For the booking screen: per vehicle type, how many drivers are free near a pickup and how far the nearest is.
create or replace function public.availability(p_lat double precision, p_lng double precision)
returns table (vehicle_type text, free_count integer, nearest_km double precision)
language sql stable security definer set search_path = public as $$
  select d.vehicle_type, count(*)::integer, min(public.km_between(p_lat, p_lng, d.lat, d.lng))
    from public.free_drivers() d, public.settings s
   where s.id = 1 and public.km_between(p_lat, p_lng, d.lat, d.lng) <= s.search_radius_km
   group by d.vehicle_type
$$;

-- The next drivers to offer a request to: nearest first, inside a radius that widens the longer it waits.
create or replace function public.pick_drivers(b public.bookings)
returns uuid[] language sql stable security definer set search_path = public as $$
  select coalesce(array_agg(id), '{}') from (
    select d.id
      from public.free_drivers() d, public.settings s
     where s.id = 1
       and d.vehicle_type = b.vehicle_type
       and not (d.id = any (b.declined_by))
       and public.km_between(b.pickup_lat, b.pickup_lng, d.lat, d.lng) <= least(
             s.search_radius_km,
             s.start_radius_km * (1 + floor(extract(epoch from now() - coalesce(b.requested_at, now())) / s.widen_every_s)))
     order by public.km_between(b.pickup_lat, b.pickup_lng, d.lat, d.lng)
     limit (select offer_batch from public.settings where id = 1)
  ) x
$$;

-- Whenever a booking becomes a request (new, paid, or handed back), offer it straight away.
create or replace function public.bookings_dispatch()
returns trigger language plpgsql security definer set search_path = public as $$
declare secs integer;
begin
  if new.status = 'requested' and (tg_op = 'INSERT' or old.status is distinct from 'requested') then
    if tg_op = 'INSERT' or old.status = 'awaiting_payment' then new.requested_at := now(); end if;
    select offer_seconds into secs from public.settings where id = 1;
    new.offered_to := public.pick_drivers(new);
    new.offer_expires_at := case when cardinality(new.offered_to) = 0 then null else now() + make_interval(secs => secs) end;
  elsif new.status <> 'requested' then
    new.offered_to := '{}';
    new.offer_expires_at := null;
  end if;
  return new;
end $$;

drop trigger if exists bookings_dispatch on public.bookings;
create trigger bookings_dispatch before insert or update of status on public.bookings
  for each row execute function public.bookings_dispatch();

-- Ask the next nearest drivers. Whoever was being asked is skipped for this job from now on.
create or replace function public.next_offer(p_booking uuid)
returns uuid[] language plpgsql security definer set search_path = public as $$
declare b public.bookings; nxt uuid[]; secs integer;
begin
  select * into b from public.bookings where id = p_booking and status = 'requested' for update;
  if b.id is null then return '{}'; end if;
  b.declined_by := b.declined_by || b.offered_to;
  b.offered_to := '{}';
  nxt := public.pick_drivers(b);
  select offer_seconds into secs from public.settings where id = 1;
  update public.bookings
     set declined_by = b.declined_by,
         offered_to = nxt,
         offer_expires_at = case when cardinality(nxt) = 0 then null else now() + make_interval(secs => secs) end
   where id = b.id;
  return nxt;
end $$;

-- Driver says no. Once everyone in the batch has said no, the next nearest are asked.
create or replace function public.decline_booking(p_booking uuid)
returns void language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  update public.bookings
     set offered_to = array_remove(offered_to, auth.uid()),
         declined_by = array_append(declined_by, auth.uid())
   where id = p_booking and status = 'requested' and auth.uid() = any (offered_to)
  returning * into b;
  if b.id is null then raise exception 'This job is no longer offered to you'; end if;
  if cardinality(b.offered_to) = 0 then perform public.next_offer(b.id); end if;
end $$;

-- Runs every few seconds: re-asks when an offer timed out or nobody was free, so the widening
-- radius and newly free drivers are picked up quickly.
create or replace function public.dispatch_tick()
returns integer language plpgsql security definer set search_path = public as $$
declare r record; n integer := 0;
begin
  for r in select id from public.bookings
            where status = 'requested' and (cardinality(offered_to) = 0 or offer_expires_at < now())
            order by created_at
  loop
    perform public.next_offer(r.id);
    n := n + 1;
  end loop;
  return n;
end $$;

-- Only the drivers a request is offered to can see it.
drop policy if exists "customers, assigned drivers, eligible drivers, admins" on public.bookings;
drop policy if exists "customers, assigned drivers, offered drivers, admins" on public.bookings;
create policy "customers, assigned drivers, offered drivers, admins" on public.bookings for select to authenticated
  using (
    customer_id = auth.uid()
    or driver_id = auth.uid()
    or public.is_admin()
    or (status = 'requested' and auth.uid() = any (offered_to))
  );

-- Accepting needs a live offer to you (a few seconds' grace for slow networks). First to accept wins.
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
     and d.id = any (offered_to) and offer_expires_at > now() - interval '5 seconds'
  returning * into b;

  if b.id is null then raise exception 'Another driver took this job'; end if;
  return b;
end $$;

-- Handing a job back skips you for it and offers it to the next nearest drivers.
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

-- Going offline passes on anything offered to you.
create or replace function public.set_online(p_online boolean)
returns public.drivers language plpgsql security definer set search_path = public as $$
declare d public.drivers; r record; left_count integer;
begin
  select * into d from public.drivers where id = auth.uid();
  if d.id is null then raise exception 'You are not registered as a driver'; end if;
  if p_online and d.status <> 'approved' then
    raise exception 'Your driver account is still waiting for approval';
  end if;
  update public.drivers set online = p_online where id = d.id returning * into d;
  if not p_online then
    for r in select id from public.bookings where status = 'requested' and d.id = any (offered_to) loop
      update public.bookings
         set offered_to = array_remove(offered_to, d.id), declined_by = array_append(declined_by, d.id)
       where id = r.id
      returning cardinality(offered_to) into left_count;
      if left_count = 0 then perform public.next_offer(r.id); end if;
    end loop;
  end if;
  return d;
end $$;

-- Requests expire counted from when they went out to drivers (after payment, for card).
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
     where (b.status = 'requested' and coalesce(b.requested_at, b.created_at) < now() - make_interval(mins => s.request_expiry_min))
        or (b.status = 'awaiting_payment' and b.created_at < now() - interval '30 minutes')
    returning 1
  )
  select count(*) into n from upd;
  return n;
end $$;

revoke execute on function public.km_between(double precision, double precision, double precision, double precision),
  public.free_drivers(), public.availability(double precision, double precision),
  public.pick_drivers(public.bookings), public.next_offer(uuid), public.dispatch_tick(),
  public.expire_stale_bookings() from public, anon, authenticated;
grant execute on function public.decline_booking(uuid) to authenticated;
grant execute on function public.availability(double precision, double precision) to service_role;
