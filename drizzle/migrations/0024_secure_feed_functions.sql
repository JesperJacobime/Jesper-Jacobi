CREATE TABLE IF NOT EXISTS public.feed_metric_events (
  post_id uuid NOT NULL REFERENCES public.live_feed_posts(id) ON DELETE CASCADE,
  voter_hash text NOT NULL,
  metric text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (post_id, voter_hash, metric)
);
ALTER TABLE public.feed_metric_events ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.record_feed_metric(_post_id uuid, _metric text, _voter_hash text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF _metric NOT IN ('agree','disagree','view','share','dwell') OR length(coalesce(_voter_hash,'')) < 16 THEN RETURN false; END IF;
  INSERT INTO public.feed_metric_events(post_id, voter_hash, metric) VALUES (_post_id, _voter_hash, _metric) ON CONFLICT DO NOTHING;
  GET DIAGNOSTICS n = ROW_COUNT;
  IF n = 0 THEN RETURN false; END IF;
  PERFORM public.increment_feed_metric(_post_id, _metric);
  RETURN true;
END $$;

REVOKE EXECUTE ON FUNCTION public.record_feed_metric(uuid, text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.record_feed_metric(uuid, text, text) TO service_role;
REVOKE EXECUTE ON FUNCTION public.increment_feed_metric(uuid, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.increment_feed_metric(uuid, text) TO service_role;

REVOKE EXECUTE ON FUNCTION public.publish_drama_post(boolean) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.publish_drama_post(boolean) TO service_role;

CREATE OR REPLACE FUNCTION public.publish_next_auto_post(force boolean DEFAULT false)
 RETURNS feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE t public.auto_feed_templates; p public.feed_posts; latest timestamptz;
BEGIN
  IF NOT (coalesce(public.has_role(auth.uid(),'admin'),false) OR coalesce(auth.role()='service_role',false)) THEN RAISE EXCEPTION 'not allowed'; END IF;
  IF NOT coalesce(force,false) THEN
    SELECT max(created_at) INTO latest FROM feed_posts;
    IF latest IS NOT NULL AND latest > now() - interval '6 hours' THEN RETURN NULL; END IF;
  END IF;
  SELECT * INTO t FROM auto_feed_templates ORDER BY times_used ASC, random() LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF t.id IS NULL THEN RETURN NULL; END IF;
  INSERT INTO feed_posts(title, content, is_auto) VALUES (t.title, t.content, true) RETURNING * INTO p;
  UPDATE auto_feed_templates SET times_used = times_used + 1, last_used_at = now() WHERE id = t.id;
  RETURN p;
END $function$;
REVOKE EXECUTE ON FUNCTION public.publish_next_auto_post(boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.publish_next_auto_post(boolean) TO authenticated, service_role;