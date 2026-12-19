-- Check for timed-out offers and newly free drivers every 5 seconds (pg_cron 1.5+ supports seconds).
select cron.schedule('moove-dispatch', '5 seconds', $$select public.dispatch_tick()$$);
