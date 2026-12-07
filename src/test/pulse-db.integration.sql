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
 SELECT * INTO result FROM public.publish_drama_post(NULL);
 IF result.id IS NOT NULL THEN RAISE EXCEPTION 'NULL bypassed the publication gate'; END IF;
 q := public.generate_pulse_quote('jesper-daily-2026-12-06:0');
 IF q <> public.generate_pulse_quote('jesper-daily-2026-12-06:0') OR length(q->>'text') < 20 THEN RAISE EXCEPTION 'Daily quote is not deterministic or is empty'; END IF;
 IF q->>'category' NOT IN ('Vibe & Boundaries','Real Over Image','Independence','Rock & Hustle') THEN RAISE EXCEPTION 'Invalid quote category'; END IF;
END $$;
-- Simulate an overdue job without committing changes to real publication dates.
UPDATE public.live_feed_posts SET created_at=now()-interval '3 hours' WHERE created_at>now()-interval '3 hours';
UPDATE public.live_feed_posts SET created_at=now()-interval '1 day'
WHERE created_at >= (date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC')
AND category IN ('Vibe & Boundaries','Real Over Image','Independence','Rock & Hustle');
DO $$
DECLARE result public.live_feed_posts; next_result public.live_feed_posts;
BEGIN
 SELECT * INTO result FROM public.publish_drama_post(false);
 IF result.id IS NULL OR result.category NOT IN ('Vibe & Boundaries','Real Over Image','Independence','Rock & Hustle') THEN RAISE EXCEPTION 'Overdue job did not persist a daily quote'; END IF;
 IF result.created_at <> date_trunc('minute',now()) THEN RAISE EXCEPTION 'Scheduled timestamp contains timing jitter'; END IF;
 SELECT * INTO next_result FROM public.publish_drama_post(false);
 IF next_result.id IS NOT NULL THEN RAISE EXCEPTION 'Immediate retry published twice'; END IF;
 UPDATE public.live_feed_posts SET created_at=date_trunc('minute',now())-interval '2 hours' WHERE id=result.id;
 SELECT * INTO next_result FROM public.publish_drama_post(false);
 IF next_result.id IS NULL THEN RAISE EXCEPTION 'Next due job did not persist a post'; END IF;
 IF result.created_at-interval '2 hours' >= (date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC') AND NOT next_result.is_hot_take THEN RAISE EXCEPTION 'Same-day job did not persist a hot take'; END IF;
 IF (SELECT count(*) FROM public.live_feed_posts WHERE content=next_result.content) <> 1 THEN RAISE EXCEPTION 'Hot take content was duplicated'; END IF;
END $$;
ROLLBACK;