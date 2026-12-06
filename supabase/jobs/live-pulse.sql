-- SQL-only background publisher. Idempotent: the named job is updated, not duplicated.
-- Runs at 00:45, 02:45, ... UTC. The SQL gate retains a minimum two-hour interval.
SELECT cron.schedule('jesper-jacobi-live-pulse', '45 */2 * * *', $$SELECT public.publish_drama_post(false);$$);