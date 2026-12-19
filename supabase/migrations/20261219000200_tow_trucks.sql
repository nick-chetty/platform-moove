-- Tow trucks: a sixth vehicle type that carries a broken-down or bought vehicle instead of furniture.
-- `tow` marks vehicles that can tow; tow items (car, motorbike) only fit those, and tow trucks carry nothing else.
alter table public.vehicle_types add column if not exists tow boolean not null default false;

insert into public.vehicle_types (id, name, blurb, fits, icon, capacity, furniture, bulk, tow, base_cents, per_km_cents, sort) values
  ('tow', 'Tow truck', 'Rollback, carries a vehicle', 'Car, bakkie or motorbike', 'tow-truck', 10, false, false, true, 90000, 3000, 6)
on conflict (id) do nothing;
