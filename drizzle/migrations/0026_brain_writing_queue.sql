CREATE TABLE public.brain_pulse_queue (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(), content text NOT NULL CHECK(char_length(content) BETWEEN 10 AND 2000),
 category text NOT NULL CHECK(category IN ('MUSIC','TECH','VENTURES','ABOUT','JOURNAL')),
 target_path text NOT NULL CHECK(target_path IN ('/music','/hack','/ventures','/jesper-jacobi','/blog')),
 created_at timestamptz NOT NULL DEFAULT now(), published_at timestamptz
);
CREATE INDEX brain_pulse_queue_pending_idx ON public.brain_pulse_queue(created_at) WHERE published_at IS NULL;
GRANT SELECT,INSERT,UPDATE,DELETE ON public.brain_pulse_queue TO authenticated;
GRANT ALL ON public.brain_pulse_queue TO service_role;
ALTER TABLE public.brain_pulse_queue ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manages brain pulse queue" ON public.brain_pulse_queue FOR ALL TO authenticated USING(public.has_role((select auth.uid()),'admin')) WITH CHECK(public.has_role((select auth.uid()),'admin'));

CREATE FUNCTION public.check_brain_daily_limit() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.role='user' THEN
  PERFORM pg_advisory_xact_lock(hashtextextended(NEW.user_id::text,773));
  IF (SELECT count(*) FROM public.brain_messages WHERE user_id=NEW.user_id AND role='user' AND created_at>now()-interval '24 hours')>=30 THEN RAISE EXCEPTION 'Daily question limit reached'; END IF;
 END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER brain_daily_limit BEFORE INSERT ON public.brain_messages FOR EACH ROW EXECUTE FUNCTION public.check_brain_daily_limit();

CREATE OR REPLACE FUNCTION public.publish_drama_post(force boolean DEFAULT false)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
 a public.drama_angles; h text; body text; s text; r public.live_feed_posts; latest timestamptz;
 q jsonb; attempt integer; today timestamptz := date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
 queued public.brain_pulse_queue;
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
 SELECT * INTO queued FROM public.brain_pulse_queue WHERE published_at IS NULL ORDER BY created_at LIMIT 1 FOR UPDATE SKIP LOCKED;
 IF queued.id IS NOT NULL THEN
  INSERT INTO public.live_feed_posts(content,category,is_hot_take,seo_keywords,slug,target_path,created_at)
  VALUES(queued.content,queued.category,true,ARRAY['Jesper Jacobi',queued.category],'brain-'||queued.id::text,queued.target_path,date_trunc('minute',now())) RETURNING * INTO r;
  UPDATE public.brain_pulse_queue SET published_at=now() WHERE id=queued.id;
  RETURN r;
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
REVOKE EXECUTE ON FUNCTION public.publish_drama_post(boolean) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.publish_drama_post(boolean) TO service_role;