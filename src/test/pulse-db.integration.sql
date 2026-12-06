-- Run against the connected database. All fixtures and generated posts roll back.
BEGIN;
INSERT INTO public.live_feed_posts (content,category,is_hot_take,seo_keywords,slug,target_path)
VALUES ('Pulse test fixture','Test',false,ARRAY['test'],'pulse-test-'||gen_random_uuid()::text,'/hack');
DO $$
DECLARE before_count bigint; after_count bigint; result public.live_feed_posts; q jsonb;
BEGIN
 SELECT count(*) INTO before_count FROM public.live_feed_posts;
 SELECT * INTO result FROM public.publish_drama_post(false);
 SELECT count(*) INTO after_count FROM public.live_feed_posts;
 IF result.id IS NOT NULL OR before_count <> after_count THEN RAISE EXCEPTION 'Two-hour publication gate failed'; END IF;
 q := public.generate_pulse_quote('jesper-daily-2026-12-06:0');
 IF q <> public.generate_pulse_quote('jesper-daily-2026-12-06:0') OR length(q->>'text') < 20 THEN RAISE EXCEPTION 'Daily quote is not deterministic or is empty'; END IF;
 IF q->>'category' NOT IN ('Vibe & Boundaries','Real Over Image','Independence','Rock & Hustle') THEN RAISE EXCEPTION 'Invalid quote category'; END IF;
END $$;
ROLLBACK;