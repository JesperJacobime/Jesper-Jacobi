CREATE TABLE public.drama_hooks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.drama_angles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL,
  line text NOT NULL,
  target_path text NOT NULL DEFAULT '/live',
  keywords text[] NOT NULL DEFAULT '{}',
  times_used integer NOT NULL DEFAULT 0,
  last_used_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX drama_angles_times_used_idx ON public.drama_angles (times_used);
CREATE INDEX live_feed_posts_created_at_idx ON public.live_feed_posts (created_at DESC);
GRANT SELECT ON public.drama_hooks, public.drama_angles TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.drama_hooks, public.drama_angles TO authenticated;
GRANT ALL ON public.drama_hooks, public.drama_angles TO service_role;
ALTER TABLE public.drama_hooks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.drama_angles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads hooks" ON public.drama_hooks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin manages hooks" ON public.drama_hooks FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Public reads angles" ON public.drama_angles FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin manages angles" ON public.drama_angles FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

INSERT INTO public.drama_hooks (text) VALUES
('Let''s be honest:'),
('Nobody dares to say it out loud, but'),
('This will make someone roll their eyes:'),
('The truth nobody wants to admit:'),
('No prisoners in 2027:');

INSERT INTO public.drama_angles (category, line, target_path, keywords) VALUES
('MUSIC','streaming platforms and labels take the cream while songwriters get crumbs. Raw rock and real drums on ''Life in an Aquarium'' beat polished algorithm pop.','/music',ARRAY['Jesper Jacobi','music streaming royalties','Life in an Aquarium','independent artist']),
('MUSIC','half of today''s chart tracks sound like copies of the same template. We build the sound with a real studio edge from Belo Horizonte.','/music',ARRAY['Jesper Jacobi','cyberpunk music','Belo Horizonte studio','indie rock']),
('MUSIC','plenty of artists buy fake numbers and play big online, but forget the song itself. ''Fabiana'' stands on its own — no shortcuts.','/music',ARRAY['Jesper Jacobi','Fabiana','fake streams','real music']),
('TECH','overrated "AI tools" milk people for pricey monthly subscriptions on things you can build yourself with clean code and internal logic.','/hack',ARRAY['Jesper Jacobi','full-stack developer','AI tools subscription','build it yourself']),
('TECH','if all your visibility depends on one social network, you own nothing. Your own platform plus sharp SEO wins in the long run.','/hack',ARRAY['Jesper Jacobi','SEO for creators','own your platform','web development']),
('TRAVEL','too many people stage fake luxury for the camera. 31 countries teach you fast that understanding the system and rate arbitrage beat an empty facade.','/travel',ARRAY['Jesper Jacobi','travel hacking','hotel rate arbitrage','31 countries']),
('TRAVEL','flight and hotel prices swing wildly with patterns and timing — most people overpay simply because they don''t know the game.','/travel',ARRAY['Jesper Jacobi','cheap flights','hotel price timing','digital nomad']),
('DRAMA','people only show up once the curve turns upward. If people don''t match your vibe, change the people, not the vibe.','/music',ARRAY['Jesper Jacobi','Season 3','RealOverImage']),
('DRAMA','Season 3 starts in 2027 and we''re turning it up even harder. Noise from the sidelines doesn''t change the direction.','/music',ARRAY['Jesper Jacobi','Season 3 2027','RealOverImage']);

CREATE OR REPLACE FUNCTION public.publish_drama_post(force boolean DEFAULT false)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  a public.drama_angles; h text; body text; s text; r public.live_feed_posts; latest timestamptz;
BEGIN
  IF force AND NOT (public.has_role(auth.uid(),'admin') OR auth.role() = 'service_role') THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  SELECT max(created_at) INTO latest FROM public.live_feed_posts;
  IF NOT force AND latest IS NOT NULL AND latest > now() - interval '6 hours' THEN
    RETURN NULL;
  END IF;
  SELECT * INTO a FROM public.drama_angles ORDER BY times_used ASC, random() LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF a.id IS NULL THEN RETURN NULL; END IF;
  SELECT text INTO h FROM public.drama_hooks ORDER BY random() LIMIT 1;
  body := trim(coalesce(h,'') || ' ' || a.line || ' #JesperJacobi #RealOverImage');
  s := left(trim(both '-' from regexp_replace(lower(coalesce(h,'') || ' ' || a.line), '[^a-z0-9]+', '-', 'g')), 70)
       || '-' || substr(md5(random()::text), 1, 6);
  INSERT INTO public.live_feed_posts (content, category, is_hot_take, seo_keywords, slug, target_path)
  VALUES (body, a.category, true, a.keywords, s, a.target_path) RETURNING * INTO r;
  UPDATE public.drama_angles SET times_used = times_used + 1, last_used_at = now() WHERE id = a.id;
  RETURN r;
END $$;
GRANT EXECUTE ON FUNCTION public.publish_drama_post(boolean) TO anon, authenticated, service_role;

UPDATE public.live_feed_posts SET content = 'Let''s be honest: streaming platforms and labels take the cream while songwriters get crumbs. Raw rock and real drums on ''Life in an Aquarium'' beat polished algorithm pop. #JesperJacobi #RealOverImage', slug = 'streaming-takes-the-cream-1001' WHERE slug = 'streaming-tager-floeden-1001';
UPDATE public.live_feed_posts SET content = 'Nobody dares to say it out loud, but if all your visibility depends on one social network, you own nothing. Your own platform plus sharp SEO wins in the long run. #JesperJacobi', slug = 'own-platform-wins-1002' WHERE slug = 'egen-platform-vinder-1002';
UPDATE public.live_feed_posts SET content = 'The truth nobody wants to admit: 31 countries teach you fast that understanding the system and rate arbitrage beat an empty facade. #JesperJacobi', slug = 'rate-arbitrage-1003' WHERE slug = 'rate-arbitrage-1003';