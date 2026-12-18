-- Expire unaccepted requests every minute (pg_cron ships with Supabase).
create extension if not exists pg_cron;

select cron.schedule('moove-expire-requests', '* * * * *', $$select public.expire_stale_bookings()$$);
