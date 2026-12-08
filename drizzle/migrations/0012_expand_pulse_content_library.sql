ALTER TABLE public.live_feed_posts ADD COLUMN IF NOT EXISTS x_posted_at timestamptz, ADD COLUMN IF NOT EXISTS x_post_id text;

INSERT INTO public.drama_hooks (text) VALUES
('Unpopular opinion from Jesper Jacobi:'),
('Say it with me:'),
('Hot take, no filter:'),
('Somebody has to say it:'),
('Real talk from the studio:'),
('Screenshot this and check back in a year:');

INSERT INTO public.drama_angles (category, line, target_path, keywords) VALUES
('MUSIC','a million streams pays less than one sold-out club night. Artists who skip live shows are leaving the real money on the table.','/music',ARRAY['Jesper Jacobi','live music income','streaming payouts']),
('MUSIC','playlist placement has become the new payola. If your song only lives because a curator was paid, it never lived at all.','/music',ARRAY['Jesper Jacobi','playlist payola','independent artist']),
('MUSIC','AI-generated tracks will flood every platform, and that is exactly why real voices and real drums become priceless.','/music',ARRAY['Jesper Jacobi','AI music','real instruments']),
('MUSIC','labels sell "360 deals" as support. In reality they own your touring, your merch and your name. Stay independent.','/music',ARRAY['Jesper Jacobi','360 deal','music label contracts']),
('MUSIC','TikTok made the 15-second hook more important than the song. Write the whole song anyway — that is what people remember.','/music',ARRAY['Jesper Jacobi','TikTok music','songwriting']),
('MUSIC','most "overnight successes" took ten years. The algorithm does not reward talent, it rewards stubbornness.','/music',ARRAY['Jesper Jacobi','music career','overnight success']),
('MUSIC','mastering everything to be the loudest track on the playlist killed dynamics. Turn it down and let the song breathe.','/music',ARRAY['Jesper Jacobi','loudness war','mixing mastering']),
('MUSIC','fans do not want perfection, they want proof you are human. Leave the breath in the vocal.','/music',ARRAY['Jesper Jacobi','authentic music','vocal recording']),
('TECH','90% of startups calling themselves "AI companies" are a prompt wrapped in a landing page and a monthly invoice.','/hack',ARRAY['Jesper Jacobi','AI startups','AI hype']),
('TECH','no-code is great until your business depends on a platform that triples its price overnight. Own your code.','/hack',ARRAY['Jesper Jacobi','no-code','own your code']),
('TECH','your password is not the weak point. You are. Social engineering beats every firewall money can buy.','/hack',ARRAY['Jesper Jacobi','cybersecurity','social engineering']),
('TECH','big tech calls it "personalization". It is surveillance with a nicer font.','/hack',ARRAY['Jesper Jacobi','privacy','big tech surveillance']),
('TECH','developers who refuse to use AI will be replaced by developers who do — not by the AI itself.','/hack',ARRAY['Jesper Jacobi','AI developers','future of coding']),
('TECH','a fast, simple website beats a beautiful slow one every single time. Google agrees.','/hack',ARRAY['Jesper Jacobi','web performance','SEO speed']),
('TECH','subscriptions for everything is the new rent. Software you cannot own is software that owns you.','/hack',ARRAY['Jesper Jacobi','subscription economy','software ownership']),
('TECH','followers are rented, email lists and domains are owned. Build where nobody can switch you off.','/hack',ARRAY['Jesper Jacobi','creator economy','own your audience']),
('TRAVEL','business class is not a luxury, it is a pricing puzzle. Points, timing and positioning beat paying full fare.','/travel',ARRAY['Jesper Jacobi','business class deals','travel points']),
('TRAVEL','"hidden gems" stop being hidden the second an influencer posts them. Go where the reviews are in the local language.','/travel',ARRAY['Jesper Jacobi','travel tips','hidden gems']),
('TRAVEL','booking sites show you "only 1 room left" because panic sells. Check the hotel directly and save money.','/travel',ARRAY['Jesper Jacobi','hotel booking tricks','book direct']),
('TRAVEL','Brazil taught me more about life than any business school ever could. Chaos is a teacher if you listen.','/travel',ARRAY['Jesper Jacobi','Brazil','Belo Horizonte']),
('TRAVEL','the digital nomad dream sold on Instagram skips the visa runs, bad Wi-Fi and lonely Sundays. Do it anyway — but do it honest.','/travel',ARRAY['Jesper Jacobi','digital nomad','remote work']),
('TRAVEL','tourist traps survive because people trust star ratings more than their own eyes. Walk two streets further.','/travel',ARRAY['Jesper Jacobi','tourist traps','travel smart']),
('DRAMA','everyone wants the result, nobody wants the 3 a.m. sessions. That is the whole difference.','/music',ARRAY['Jesper Jacobi','RealOverImage','grind']),
('DRAMA','the people laughing at your start are the same people asking for guest-list spots later. Keep building.','/music',ARRAY['Jesper Jacobi','RealOverImage','haters']),
('DRAMA','image fades, catalogue stays. I would rather be real than viral.','/music',ARRAY['Jesper Jacobi','RealOverImage','authenticity']),
('DRAMA','networking events are full of people selling dreams to each other. Make the thing first, then talk.','/hack',ARRAY['Jesper Jacobi','networking','build first']),
('DRAMA','"stay humble" is often advice from people who never had anything to be proud of. Be confident and keep working.','/music',ARRAY['Jesper Jacobi','confidence','RealOverImage']),
('DRAMA','loyalty online lasts until the next trend. Loyalty in real life is built in the room. Show up.','/music',ARRAY['Jesper Jacobi','real fans','community']),
('DRAMA','copying someone else''s style gets you attention for a week. Your own sound gets you a career.','/music',ARRAY['Jesper Jacobi','original sound','RealOverImage']),
('DRAMA','most people quit right before it starts working. Season 3 is proof that patience is a weapon.','/music',ARRAY['Jesper Jacobi','Season 3 2027','persistence']);

CREATE OR REPLACE FUNCTION public.publish_drama_post(force boolean DEFAULT false)
RETURNS public.live_feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  a public.drama_angles; h text; body text; s text; r public.live_feed_posts; latest timestamptz;
BEGIN
  IF force AND NOT (public.has_role(auth.uid(),'admin') OR auth.role() = 'service_role') THEN
    RAISE EXCEPTION 'not allowed';
  END IF;
  SELECT max(created_at) INTO latest FROM public.live_feed_posts;
  IF NOT force AND latest IS NOT NULL AND latest > now() - interval '2 hours' THEN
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