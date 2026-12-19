-- Launch settings for Mooovv Same-Day Bakkie:
--   1. Card only at launch (cash can be switched back on in settings).
--   2. No busy-time extras on chosen vehicles until a date (bakkies, launch month).
--   3. Drivers photograph the load at pickup and at drop-off; the job can't move on without it.

-- ---------- 1 + 2: settings ----------
alter table public.settings
  add column if not exists cash_enabled     boolean     not null default false,
  add column if not exists no_peak_vehicles text[]      not null default '{bakkie}',
  add column if not exists no_peak_until    timestamptz          default '2027-03-01 00:00:00+02';

comment on column public.settings.cash_enabled is 'false = card only. Cash jobs lose the record and Mooovv''s fee often goes uncollected.';
comment on column public.settings.no_peak_vehicles is 'Vehicle types that pay no busy-time extra until no_peak_until (null = forever).';

-- Belt and braces: no cash booking can be created while cash is off, whatever calls the insert.
create or replace function public.bookings_cash_check()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.payment_method = 'cash' and not (select cash_enabled from public.settings where id = 1) then
    raise exception 'Mooovv is card only right now';
  end if;
  return new;
end $$;

drop trigger if exists bookings_cash_check on public.bookings;
create trigger bookings_cash_check before insert on public.bookings
  for each row execute function public.bookings_cash_check();

-- ---------- 3: pickup and drop-off photos ----------
alter table public.bookings
  add column if not exists pickup_photo_path  text,
  add column if not exists dropoff_photo_path text;

insert into storage.buckets (id, name, public) values ('job-photos', 'job-photos', false)
on conflict (id) do nothing;

create policy "drivers upload own job photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'job-photos' and (storage.foldername(name))[1] = auth.uid()::text);

create policy "drivers replace own job photos" on storage.objects for update to authenticated
  using (bucket_id = 'job-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- Drivers see their own; the customer sees the photos of their own job; admins see all.
create policy "job photos: driver, that job's customer, admins" on storage.objects for select to authenticated
  using (bucket_id = 'job-photos' and (
    (storage.foldername(name))[1] = auth.uid()::text
    or public.is_admin()
    or exists (select 1 from public.bookings b
                where b.customer_id = auth.uid()
                  and name in (b.pickup_photo_path, b.dropoff_photo_path))
  ));

-- The driver records the photo they uploaded. Pickup: once arrived or loading. Drop-off: on the road.
create or replace function public.set_job_photo(p_booking uuid, p_kind text, p_path text)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare b public.bookings;
begin
  if p_kind not in ('pickup', 'dropoff') then raise exception 'Unknown photo'; end if;
  if p_path is distinct from auth.uid()::text || '/' || p_booking::text || '-' || p_kind || '.jpg' then
    raise exception 'That photo is not in your folder';
  end if;

  select * into b from public.bookings where id = p_booking and driver_id = auth.uid() for update;
  if b.id is null then raise exception 'This is not your job'; end if;
  if p_kind = 'pickup' and b.status not in ('arrived', 'loading') then
    raise exception 'Take the pickup photo at pickup';
  end if;
  if p_kind = 'dropoff' and b.status <> 'in_transit' then
    raise exception 'Take the drop-off photo at drop-off';
  end if;

  update public.bookings
     set pickup_photo_path  = case when p_kind = 'pickup'  then p_path else pickup_photo_path end,
         dropoff_photo_path = case when p_kind = 'dropoff' then p_path else dropoff_photo_path end
   where id = b.id
  returning * into b;
  return b;
end $$;

revoke execute on function public.set_job_photo(uuid, text, text) from public, anon;
grant execute on function public.set_job_photo(uuid, text, text) to authenticated;

-- Same as before, plus: no trip without a pickup photo, no delivery without a drop-off photo.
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
  if p_status = 'in_transit' and b.pickup_photo_path is null then
    raise exception 'Take a photo of the load before you drive';
  end if;
  if p_status = 'delivered' and b.dropoff_photo_path is null then
    raise exception 'Take a photo at drop-off before you complete the job';
  end if;

  update public.bookings
     set status = p_status,
         delivered_at = case when p_status = 'delivered' then now() else delivered_at end,
         payment_status = case when p_status = 'delivered' and payment_method = 'cash' then 'paid' else payment_status end
   where id = b.id
  returning * into b;

  if p_status = 'delivered' then
    if b.payment_method = 'card' then
      insert into public.ledger (driver_id, booking_id, kind, amount_cents, note)
      values (b.driver_id, b.id, 'trip_earning', b.driver_payout_cents, 'Card moove');
    else
      insert into public.ledger (driver_id, booking_id, kind, amount_cents, note)
      values (b.driver_id, b.id, 'cash_commission', -(b.price_cents - b.driver_payout_cents), 'Moove fee on cash moove');
    end if;
  end if;
  return b;
end $$;
