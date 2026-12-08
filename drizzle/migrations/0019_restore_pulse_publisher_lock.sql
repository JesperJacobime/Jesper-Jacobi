CREATE EXTENSION IF NOT EXISTS pg_cron;
CREATE OR REPLACE FUNCTION public.publish_drama_post(force boolean DEFAULT false)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 a public.drama_angles; h text; body text; s text; r public.live_feed_posts; latest timestamptz;
BEGIN
 IF force AND NOT (coalesce(public.has_role(auth.uid(),'admin'),false) OR coalesce(auth.role() = 'service_role',false)) THEN
  RAISE EXCEPTION 'not allowed';
 END IF;
 IF NOT pg_try_advisory_xact_lock(6102026, 247) THEN RETURN NULL; END IF;
 SELECT max(created_at) INTO latest FROM public.live_feed_posts;
 IF NOT force AND latest IS NOT NULL AND latest > now() - interval '2 hours' THEN RETURN NULL; END IF;
 SELECT * INTO a FROM public.drama_angles ORDER BY times_used ASC, random() LIMIT 1 FOR UPDATE SKIP LOCKED;
 IF a.id IS NULL THEN RETURN NULL; END IF;
 SELECT text INTO h FROM public.drama_hooks ORDER BY random() LIMIT 1;
 body := trim(coalesce(h,'') || ' ' || a.line || ' #JesperJacobi #RealOverImage');
 s := left(trim(both '-' from regexp_replace(lower(coalesce(h,'') || ' ' || a.line), '[^a-z0-9]+', '-', 'g')),70) || '-' || substr(md5(random()::text),1,6);
 INSERT INTO public.live_feed_posts (content,category,is_hot_take,seo_keywords,slug,target_path)
 VALUES (body,a.category,true,a.keywords,s,a.target_path) RETURNING * INTO r;
 UPDATE public.drama_angles SET times_used=times_used+1,last_used_at=now() WHERE id=a.id;
 RETURN r;
END $$;