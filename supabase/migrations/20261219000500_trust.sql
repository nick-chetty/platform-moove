-- Mooovv is a marketplace: it connects customers with vetted, independent drivers.
-- Everyone accepts terms saying so, and drivers whose ratings fall too low are paused automatically.

-- Terms acceptance (recorded by the server, so the date can't be faked).
alter table public.profiles add column if not exists terms_accepted_at timestamptz;
alter table public.drivers
  add column if not exists driver_terms_accepted_at timestamptz,
  add column if not exists status_note text;

create or replace function public.accept_terms()
returns timestamptz language sql security definer set search_path = public as $$
  update public.profiles set terms_accepted_at = now() where id = auth.uid() returning terms_accepted_at
$$;

create or replace function public.accept_driver_terms()
returns timestamptz language sql security definer set search_path = public as $$
  update public.drivers set driver_terms_accepted_at = now() where id = auth.uid() returning driver_terms_accepted_at
$$;

-- Approved drivers can't go online without having accepted the driver terms.
create or replace function public.set_online_terms_check()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.online and not old.online and new.driver_terms_accepted_at is null then
    raise exception 'Accept the driver terms in the app before going online';
  end if;
  return new;
end $$;
drop trigger if exists drivers_terms_check on public.drivers;
create trigger drivers_terms_check before update of online on public.drivers
  for each row execute function public.set_online_terms_check();

-- Rating-based pausing.
alter table public.settings
  add column if not exists min_driver_rating numeric not null default 4.2 check (min_driver_rating between 1 and 5),
  add column if not exists min_ratings_to_pause integer not null default 10 check (min_ratings_to_pause >= 1);

create or replace function public.rate_booking(p_booking uuid, p_rating integer)
returns public.bookings language plpgsql security definer set search_path = public as $$
declare b public.bookings; d public.drivers; s public.settings;
begin
  if p_rating not between 1 and 5 then raise exception 'Rating must be 1 to 5'; end if;
  update public.bookings set customer_rating = p_rating
   where id = p_booking and customer_id = auth.uid() and status = 'delivered' and customer_rating is null
  returning * into b;
  if b.id is null then raise exception 'This job cannot be rated'; end if;

  update public.drivers
     set rating = round(((rating * rating_count) + p_rating) / (rating_count + 1)::numeric, 2),
         rating_count = rating_count + 1
   where id = b.driver_id
  returning * into d;

  -- Too many poor ratings: pause the driver until an admin reviews them.
  select * into s from public.settings where id = 1;
  if d.status = 'approved' and d.rating_count >= s.min_ratings_to_pause and d.rating < s.min_driver_rating then
    update public.drivers
       set status = 'suspended', online = false,
           status_note = format('Paused automatically: rating %s after %s jobs (minimum %s)', d.rating, d.rating_count, s.min_driver_rating)
     where id = d.id;
  end if;
  return b;
end $$;

revoke execute on function public.set_online_terms_check() from public, anon, authenticated;
grant execute on function public.accept_terms(), public.accept_driver_terms() to authenticated;

-- Re-approving a driver clears the pause note.
create or replace function public.admin_set_driver_status(p_driver uuid, p_status public.driver_status)
returns public.drivers language plpgsql security definer set search_path = public as $$
declare d public.drivers;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  update public.drivers
     set status = p_status,
         online = case when p_status = 'approved' then online else false end,
         status_note = case when p_status = 'approved' then null else status_note end
   where id = p_driver
  returning * into d;
  return d;
end $$;
