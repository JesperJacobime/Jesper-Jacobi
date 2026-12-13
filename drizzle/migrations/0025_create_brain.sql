CREATE TABLE public.brain_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  topic text NOT NULL CHECK (char_length(topic) BETWEEN 1 AND 40),
  title text NOT NULL CHECK (char_length(title) BETWEEN 1 AND 160),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 4000),
  active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.brain_entries TO authenticated;
GRANT ALL ON public.brain_entries TO service_role;
ALTER TABLE public.brain_entries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manages brain entries" ON public.brain_entries FOR ALL TO authenticated
  USING (public.has_role((select auth.uid()), 'admin'::public.app_role))
  WITH CHECK (public.has_role((select auth.uid()), 'admin'::public.app_role));

CREATE TABLE public.brain_messages (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  role text NOT NULL CHECK (role IN ('user','assistant')),
  content text NOT NULL CHECK (char_length(content) BETWEEN 1 AND 8000),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX brain_messages_user_created_idx ON public.brain_messages (user_id, created_at DESC);
GRANT SELECT, INSERT ON public.brain_messages TO authenticated;
GRANT ALL ON public.brain_messages TO service_role;
ALTER TABLE public.brain_messages ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Read own brain messages or admin" ON public.brain_messages FOR SELECT TO authenticated
  USING (user_id = (select auth.uid()) OR public.has_role((select auth.uid()), 'admin'::public.app_role));
CREATE POLICY "Save own questions" ON public.brain_messages FOR INSERT TO authenticated
  WITH CHECK (user_id = (select auth.uid()) AND role = 'user' AND char_length(content) <= 1000);

INSERT INTO public.brain_entries (topic, title, content, sort_order) VALUES
('Identity', 'Who Jesper Jacobi is', 'Jesper Jacobi is a Danish music producer, songwriter, coder and entrepreneur, currently based in Brazil. His statement is "Beyond Boundaries." and his four fields are music, technology, innovation and business. The brand and author name is always Jesper Jacobi.', 10),
('Journey', '2008–2012: Entrepreneurial debut and national champion', 'Founded his first digital ventures in Denmark (JJCOM and Forum inc DK) and trained as a Web Integrator. Co-founded Polymono in Young Enterprise, winning the Danish National Championship for an interactive smartboard built with a modified Nintendo Wii controller — a win that also took the project to Iceland.', 20),
('Journey', '2008–2023: 15 years of web, SEO and B2B software', 'Built and ran Forum inc DK for 15 years across web development, technical SEO and digital portals. Worked as an SEO Specialist at Green.Click A/S (2011–2013) and led a B2B software platform as full-time Head of Growth from 2020 to 2023.', 30),
('Journey', '2015–2024: 30+ countries, travel hacking and songwriting', 'Traveled across Europe, the US, the Caribbean and Latin America while diving deep into travel hacking and loyalty arbitrage. Returned to songwriting as a personal craft, releasing the single "Fabiana" in 2024.', 40),
('Journey', 'Sep 2024–present: Jacobi Music', 'Leads Jacobi Music (jacobimusic.com) — a music news platform, tech hub and independent label combining AI workflows, artist development and global distribution.', 50),
('Journey', 'Nov 2024–present: Based in Brazil', 'Relocated his base to Brazil, combining full-stack development and independent web projects (jesperjacobi.com, likethebeatles.com, mundodoaquario.com) with studio sessions in stoner rock — including "American Girl", upcoming tracks and an animated music film for "Fabiana".', 60),
('Music', 'Music and production', 'Rock, stoner rock, songwriting and studio sessions. Jesper prefers raw rock and real drums over polished algorithm pop, and believes fans want proof that the artist is human rather than perfection.', 70),
('Hack', 'Code and experiments', 'Explores AI, full-stack builds, creative tools and automation — including the Live Pulse feed, the 3D digital showroom and the hacker terminal on jesperjacobi.com. Believes a fast, simple website beats a beautiful slow one, and that owning your own platform plus sharp SEO wins in the long run.', 80),
('Ventures', 'Ventures and their status', 'Jacobi Music (music services and artist development) is in development. Ticketpass.me (a digital ticket and travel platform concept) is in development. Travel projects (hospitality and digital booking concepts, including the hotel finder with AI suggestions) are at concept stage. These are projects in progress, not finished launches.', 90),
('Views', 'Independence and ownership', 'If all your visibility depends on one social network, you own nothing. Build small, own the system, stay independent: own the relationship with the listener or customer, not just the stream or the platform account.', 100),
('Views', 'Real over image', 'Real over image. No boxes, no permission. If the energy turns fake, walk away without explaining. Be confident and keep working; most "overnight successes" took years.', 110),
('Voice', 'How Jesper speaks', 'Direct, confident and concrete. Short sentences, a clear opinion first, then the reasoning. Speaks from experience as a producer, coder and world traveler. No corporate language, no hype, no empty motivational phrases.', 120);