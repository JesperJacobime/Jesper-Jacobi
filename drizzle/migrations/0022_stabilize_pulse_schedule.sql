CREATE OR REPLACE FUNCTION public.publish_drama_post(force boolean DEFAULT false)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
 a public.drama_angles; h text; body text; s text; r public.live_feed_posts; latest timestamptz;
 q jsonb; attempt integer; today timestamptz := date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 force := coalesce(force,false);
 IF force AND NOT (coalesce(public.has_role(auth.uid(),'admin'),false) OR coalesce(auth.role()='service_role',false)) THEN RAISE EXCEPTION 'not allowed'; END IF;
 IF NOT pg_try_advisory_xact_lock(6102026,247) THEN RETURN NULL; END IF;
 SELECT max(created_at) INTO latest FROM public.live_feed_posts;
 IF NOT force AND latest IS NOT NULL AND latest > now()-interval '2 hours' THEN RETURN NULL; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.live_feed_posts WHERE created_at>=today AND category IN ('Vibe & Boundaries','Real Over Image','Independence','Rock & Hustle')) THEN
  FOR attempt IN 0..19 LOOP
   q := public.generate_pulse_quote('jesper-daily-'||(now() AT TIME ZONE 'UTC')::date::text||':'||attempt::text);
   body := (q->>'text')||E'\n\n#JesperJacobi #RealOverImage';
   IF NOT EXISTS (SELECT 1 FROM public.live_feed_posts WHERE content=body) THEN
    INSERT INTO public.live_feed_posts (content,category,is_hot_take,seo_keywords,slug,target_path,created_at)
    VALUES (body,q->>'category',false,ARRAY['Jesper Jacobi','Real Over Image','daily quote'],'daily-'||(now() AT TIME ZONE 'UTC')::date::text||'-'||substr(md5(body),1,8),'/jesper-jacobi',date_trunc('minute',now())) RETURNING * INTO r;
    RETURN r;
   END IF;
  END LOOP;
 END IF;
 SELECT da.* INTO a FROM public.drama_angles da
 WHERE EXISTS (SELECT 1 FROM public.drama_hooks dh WHERE NOT EXISTS (
  SELECT 1 FROM public.live_feed_posts lp WHERE lp.content=trim(dh.text||' '||da.line||' #JesperJacobi #RealOverImage')
 )) ORDER BY da.times_used ASC,random() LIMIT 1 FOR UPDATE OF da SKIP LOCKED;
 IF a.id IS NULL THEN RETURN NULL; END IF;
 SELECT dh.text INTO h FROM public.drama_hooks dh WHERE NOT EXISTS (
  SELECT 1 FROM public.live_feed_posts lp WHERE lp.content=trim(dh.text||' '||a.line||' #JesperJacobi #RealOverImage')
 ) ORDER BY random() LIMIT 1;
 body := trim(coalesce(h,'')||' '||a.line||' #JesperJacobi #RealOverImage');
 s := left(trim(both '-' from regexp_replace(lower(coalesce(h,'')||' '||a.line),'[^a-z0-9]+','-','g')),70)||'-'||substr(md5(random()::text),1,6);
 INSERT INTO public.live_feed_posts (content,category,is_hot_take,seo_keywords,slug,target_path,created_at)
 VALUES (body,a.category,true,a.keywords,s,a.target_path,date_trunc('minute',now())) RETURNING * INTO r;
 UPDATE public.drama_angles SET times_used=times_used+1,last_used_at=now() WHERE id=a.id;
 RETURN r;
END $$;