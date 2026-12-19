-- A small flat waiting fee on every trip (covers the driver's time loading and offloading).
-- Not per minute: it's included in the price the customer sees before booking. Set to 0 to switch off.
alter table public.settings
  add column if not exists waiting_fee_cents integer not null default 5000 check (waiting_fee_cents >= 0);

-- What each booking was charged, for receipts and the driver's breakdown.
alter table public.bookings
  add column if not exists waiting_fee_cents integer not null default 0 check (waiting_fee_cents >= 0);
