CREATE TABLE public.live_feed_posts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  content text NOT NULL,
  category text NOT NULL DEFAULT 'LIVE',
  is_hot_take boolean NOT NULL DEFAULT false,
  seo_keywords text[] NOT NULL DEFAULT '{}',
  slug text NOT NULL UNIQUE,
  target_path text NOT NULL DEFAULT '/live',
  momentum_score numeric NOT NULL DEFAULT 50,
  agree_count integer NOT NULL DEFAULT 0,
  disagree_count integer NOT NULL DEFAULT 0,
  views_count integer NOT NULL DEFAULT 0,
  shares_count integer NOT NULL DEFAULT 0,
  dwell_count integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.live_feed_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.live_feed_posts TO authenticated;
GRANT ALL ON public.live_feed_posts TO service_role;
ALTER TABLE public.live_feed_posts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads live feed" ON public.live_feed_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin manages live feed" ON public.live_feed_posts FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.increment_feed_metric(post_id uuid, metric_name text)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE r public.live_feed_posts;
BEGIN
  UPDATE public.live_feed_posts SET
    agree_count = agree_count + (metric_name='agree')::int,
    disagree_count = disagree_count + (metric_name='disagree')::int,
    views_count = views_count + (metric_name='view')::int,
    shares_count = shares_count + (metric_name='share')::int,
    dwell_count = dwell_count + (metric_name='dwell')::int,
    momentum_score = momentum_score + CASE metric_name WHEN 'agree' THEN 1 WHEN 'disagree' THEN 1 WHEN 'share' THEN 2 ELSE 0.1 END
  WHERE id = post_id AND metric_name IN ('agree','disagree','view','share','dwell')
  RETURNING * INTO r;
  RETURN r;
END $$;
GRANT EXECUTE ON FUNCTION public.increment_feed_metric(uuid, text) TO anon, authenticated;

ALTER PUBLICATION supabase_realtime ADD TABLE public.live_feed_posts;

INSERT INTO public.live_feed_posts (content, category, is_hot_take, seo_keywords, slug, target_path, momentum_score) VALUES
('Lad os være ærlige: streamingtjenester og labels tager fløden, mens sangskrivere får smuler. Rå rock og ægte trommer på ''Life in an Aquarium'' slår poleret algoritme-pop. #JesperJacobi #RealOverImage','MUSIC',true,ARRAY['Jesper Jacobi','streaming','Life in an Aquarium'],'streaming-tager-floeden-1001','/music',98.5),
('Ingen tør sige det højt, men hvis hele din synlighed afhænger af ét socialt medie, ejer du ingenting. Egen platform + skarp SEO vinder i det lange løb. #JesperJacobi','TECH',true,ARRAY['Jesper Jacobi','SEO'],'egen-platform-vinder-1002','/hack',91.2),
('Sandheden ingen vil indrømme: 31 lande lærer dig hurtigt, at systemforståelse og rate arbitrage slår tom facade. #JesperJacobi','TRAVEL',true,ARRAY['Jesper Jacobi','travel hacking'],'rate-arbitrage-1003','/travel',87.0);