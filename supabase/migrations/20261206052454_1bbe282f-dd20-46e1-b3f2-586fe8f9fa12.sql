CREATE OR REPLACE FUNCTION public.generate_pulse_quote(seed text)
RETURNS jsonb LANGUAGE plpgsql IMMUTABLE SET search_path=public AS $$
DECLARE
 banks jsonb := $banks${"triggers":["people don't match your vibe","the room feels too small","they only listen to noise","the energy turns fake","the door won't open","respect leaves the table","they try to put you in a box","the rules stop making sense","someone asks you to shrink","loyalty stops showing up in action"],"pivots":["change the people, not the vibe","build your own stage","walk away without explaining","protect your frequency","build your own system","raise the standard and move on","turn up the volume and keep moving","leave the table immediately","choose freedom over approval","stay raw and keep building"],"contrastsA":["Fake energy gets loud","Everyone polishes the surface","Most people wait for permission","Noise demands attention","Trends fade overnight","Masks look good from a distance","Talk is cheap","Small minds chase approval"],"contrastsB":["real energy just moves","I prefer the scratch in the paint","I build my own way","momentum speaks for itself","authenticity stays undefeated","the truth hits harder up close","action settles everything","builders chase freedom"],"punchlines":["Respect is non-negotiable.","Freedom isn't given — it's built.","No boxes. No permission.","Less noise. More action.","Keep the circle small and the standards high.","Code by day. Rock in the notebook by night.","I'm not here to fit in. I'm here to be real.","Not everyone deserves a front-row seat in your life.","Stop explaining your frequency.","Either it's real, or I'm gone."],"signoffs":["Real over image.","My way — or the highway.","Hello, My Name is Human.","Own your frequency.","Built, not bought.","Zero compromises.","No masks.","Every single day."]}$banks$::jsonb;
 picked jsonb := '{}'::jsonb; k text; idx integer; pattern integer; body text; cat text;
BEGIN
 FOREACH k IN ARRAY ARRAY['triggers','pivots','contrastsA','contrastsB','punchlines','signoffs'] LOOP
  idx := (('x'||substr(md5(seed||':'||k),1,8))::bit(32)::bigint % jsonb_array_length(banks->k))::integer;
  picked := picked || jsonb_build_object(k, banks->k->>idx);
 END LOOP;
 pattern := (('x'||substr(md5(seed||':pattern'),1,8))::bit(32)::bigint % 5)::integer;
 CASE pattern
  WHEN 0 THEN body := 'If '||(picked->>'triggers')||', '||(picked->>'pivots')||'.'||E'\n\n'||(picked->>'punchlines')||E'\n\n'||(picked->>'signoffs'); cat := 'Vibe & Boundaries';
  WHEN 1 THEN body := (picked->>'contrastsA')||'.'||E'\n\n'||upper(left(picked->>'contrastsB',1))||substr(picked->>'contrastsB',2)||'.'||E'\n\n'||(picked->>'signoffs'); cat := 'Real Over Image';
  WHEN 2 THEN body := (picked->>'punchlines')||E'\n\n'||(picked->>'signoffs'); cat := 'Independence';
  WHEN 3 THEN body := 'When '||(picked->>'triggers')||', '||(picked->>'pivots')||'.'||E'\n\n'||(picked->>'contrastsA')||' — '||(picked->>'contrastsB')||'.'; cat := 'Rock & Hustle';
  ELSE body := (picked->>'punchlines')||E'\n\n'||'If '||(picked->>'triggers')||', '||(picked->>'pivots')||'.'||E'\n\n'||(picked->>'signoffs'); cat := 'Vibe & Boundaries';
 END CASE;
 RETURN jsonb_build_object('text',body,'category',cat);
END $$;
REVOKE ALL ON FUNCTION public.generate_pulse_quote(text) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.generate_pulse_quote(text) TO service_role;

CREATE OR REPLACE FUNCTION public.publish_drama_post(force boolean DEFAULT false)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE
 a public.drama_angles; h text; body text; s text; r public.live_feed_posts; latest timestamptz;
 q jsonb; attempt integer; today timestamptz := date_trunc('day',now() AT TIME ZONE 'UTC') AT TIME ZONE 'UTC';
BEGIN
 IF force AND NOT (coalesce(public.has_role(auth.uid(),'admin'),false) OR coalesce(auth.role()='service_role',false)) THEN RAISE EXCEPTION 'not allowed'; END IF;
 IF NOT pg_try_advisory_xact_lock(6102026,247) THEN RETURN NULL; END IF;
 SELECT max(created_at) INTO latest FROM public.live_feed_posts;
 IF NOT force AND latest IS NOT NULL AND latest > now()-interval '2 hours' THEN RETURN NULL; END IF;
 IF NOT EXISTS (SELECT 1 FROM public.live_feed_posts WHERE created_at>=today AND category IN ('Vibe & Boundaries','Real Over Image','Independence','Rock & Hustle')) THEN
  FOR attempt IN 0..19 LOOP
   q := public.generate_pulse_quote('jesper-daily-'||(now() AT TIME ZONE 'UTC')::date::text||':'||attempt::text);
   body := (q->>'text')||E'\n\n#JesperJacobi #RealOverImage';
   IF NOT EXISTS (SELECT 1 FROM public.live_feed_posts WHERE content=body) THEN
    INSERT INTO public.live_feed_posts (content,category,is_hot_take,seo_keywords,slug,target_path)
    VALUES (body,q->>'category',false,ARRAY['Jesper Jacobi','Real Over Image','daily quote'],'daily-'||(now() AT TIME ZONE 'UTC')::date::text||'-'||substr(md5(body),1,8),'/jesper-jacobi') RETURNING * INTO r;
    RETURN r;
   END IF;
  END LOOP;
 END IF;
 SELECT * INTO a FROM public.drama_angles ORDER BY times_used ASC,random() LIMIT 1 FOR UPDATE SKIP LOCKED;
 IF a.id IS NULL THEN RETURN NULL; END IF;
 SELECT text INTO h FROM public.drama_hooks ORDER BY random() LIMIT 1;
 body := trim(coalesce(h,'')||' '||a.line||' #JesperJacobi #RealOverImage');
 IF EXISTS (SELECT 1 FROM public.live_feed_posts WHERE content=body) THEN RETURN NULL; END IF;
 s := left(trim(both '-' from regexp_replace(lower(coalesce(h,'')||' '||a.line),'[^a-z0-9]+','-','g')),70)||'-'||substr(md5(random()::text),1,6);
 INSERT INTO public.live_feed_posts (content,category,is_hot_take,seo_keywords,slug,target_path)
 VALUES (body,a.category,true,a.keywords,s,a.target_path) RETURNING * INTO r;
 UPDATE public.drama_angles SET times_used=times_used+1,last_used_at=now() WHERE id=a.id;
 RETURN r;
END $$;