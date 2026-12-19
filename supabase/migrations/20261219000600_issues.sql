-- "Report a problem": within `issue_window_days` of delivery the customer sends a photo and a description.
-- It's a shared record for the customer and the driver on the job to sort out between themselves; Mooovv
-- pays nothing. An admin can see every report (e.g. to spot drivers with repeated problems) and close it.

alter table public.settings
  add column if not exists issue_window_days integer not null default 3 check (issue_window_days between 1 and 30),
  add column if not exists high_value_cents integer not null default 2500000;  -- R25 000: above this, customers need their own insurance

create table if not exists public.issues (
  id            uuid primary key default gen_random_uuid(),
  booking_id    uuid not null unique references public.bookings (id),
  customer_id   uuid not null references public.profiles (id),
  driver_id     uuid references public.drivers (id),
  description   text not null check (length(description) between 10 and 1000),
  photo_path    text,
  status        text not null default 'open' check (status in ('open', 'resolved', 'closed')),
  admin_note    text check (length(admin_note) <= 500),
  created_at    timestamptz not null default now(),
  resolved_at   timestamptz
);

alter table public.issues enable row level security;
-- Customer and driver on the job can both see the report (shared record, no blame); admins see all.
create policy "customer, driver on the job, admins read issues" on public.issues for select to authenticated
  using (customer_id = auth.uid() or driver_id = auth.uid() or public.is_admin());
revoke insert, update, delete on public.issues from authenticated;

-- Customer reports a problem with a delivered job.
create or replace function public.report_issue(p_booking uuid, p_description text, p_photo_path text default null)
returns public.issues language plpgsql security definer set search_path = public as $$
declare b public.bookings; i public.issues; days integer;
begin
  select issue_window_days into days from public.settings where id = 1;
  select * into b from public.bookings where id = p_booking and customer_id = auth.uid();
  if b.id is null then raise exception 'This is not your booking'; end if;
  if b.status <> 'delivered' then raise exception 'You can report a problem once the job is delivered'; end if;
  if b.delivered_at < now() - make_interval(days => days) then
    raise exception 'Problems must be reported within % days of delivery', days;
  end if;
  if p_photo_path is not null and p_photo_path not like auth.uid()::text || '/%' then
    raise exception 'Invalid photo';
  end if;
  insert into public.issues (booking_id, customer_id, driver_id, description, photo_path)
  values (b.id, b.customer_id, b.driver_id, trim(p_description), p_photo_path)
  returning * into i;
  return i;
exception when unique_violation then
  raise exception 'You already reported a problem for this job';
end $$;

-- Admin closes a report: 'resolved' (sorted out between customer and driver) or 'closed' (no further action).
create or replace function public.admin_resolve_issue(p_issue uuid, p_status text, p_note text)
returns public.issues language plpgsql security definer set search_path = public as $$
declare i public.issues;
begin
  if not public.is_admin() then raise exception 'Admins only'; end if;
  if p_status not in ('resolved', 'closed') then raise exception 'Invalid outcome'; end if;
  update public.issues
     set status = p_status, admin_note = left(p_note, 500), resolved_at = now()
   where id = p_issue and status = 'open'
  returning * into i;
  if i.id is null then raise exception 'This report was already handled'; end if;
  return i;
end $$;

grant execute on function public.report_issue(uuid, text, text), public.admin_resolve_issue(uuid, text, text) to authenticated;

-- Private photo bucket: customers upload into their own folder; they and admins can read.
insert into storage.buckets (id, name, public) values ('issue-photos', 'issue-photos', false)
on conflict (id) do nothing;
create policy "customers upload own issue photos" on storage.objects for insert to authenticated
  with check (bucket_id = 'issue-photos' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "customers and admins read issue photos" on storage.objects for select to authenticated
  using (bucket_id = 'issue-photos' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin()));
