CREATE TABLE public.auto_feed_templates (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, content text NOT NULL, times_used int NOT NULL DEFAULT 0, last_used_at timestamptz);
CREATE TABLE public.feed_posts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, content text NOT NULL, is_auto boolean NOT NULL DEFAULT true, created_at timestamptz NOT NULL DEFAULT now());
CREATE TABLE public.auto_chat_rules (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), keywords text[] NOT NULL DEFAULT '{}', reply_text text NOT NULL);
CREATE TABLE public.chat_messages (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), conversation_id uuid NOT NULL, sender_role text NOT NULL, content text NOT NULL, created_at timestamptz NOT NULL DEFAULT now());
CREATE INDEX ON public.chat_messages(conversation_id, created_at);

GRANT SELECT ON public.feed_posts TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.feed_posts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auto_feed_templates TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.auto_chat_rules TO authenticated;
GRANT SELECT ON public.chat_messages TO authenticated;
GRANT ALL ON public.auto_feed_templates, public.feed_posts, public.auto_chat_rules, public.chat_messages TO service_role;

ALTER TABLE public.auto_feed_templates ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.auto_chat_rules ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.chat_messages ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public reads feed" ON public.feed_posts FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin manages feed" ON public.feed_posts FOR ALL TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admin manages templates" ON public.auto_feed_templates FOR ALL TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admin manages rules" ON public.auto_chat_rules FOR ALL TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admin reads chats" ON public.chat_messages FOR SELECT TO authenticated USING (has_role(auth.uid(),'admin'));

CREATE OR REPLACE FUNCTION public.publish_next_auto_post(force boolean DEFAULT false)
RETURNS public.feed_posts LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE t public.auto_feed_templates; p public.feed_posts; latest timestamptz;
BEGIN
  IF force AND NOT has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'not allowed'; END IF;
  IF NOT force THEN
    SELECT max(created_at) INTO latest FROM feed_posts;
    IF latest IS NOT NULL AND latest > now() - interval '6 hours' THEN RETURN NULL; END IF;
  END IF;
  SELECT * INTO t FROM auto_feed_templates ORDER BY times_used ASC, random() LIMIT 1 FOR UPDATE SKIP LOCKED;
  IF t.id IS NULL THEN RETURN NULL; END IF;
  INSERT INTO feed_posts(title, content, is_auto) VALUES (t.title, t.content, true) RETURNING * INTO p;
  UPDATE auto_feed_templates SET times_used = times_used + 1, last_used_at = now() WHERE id = t.id;
  RETURN p;
END $$;
REVOKE ALL ON FUNCTION public.publish_next_auto_post(boolean) FROM public;
GRANT EXECUTE ON FUNCTION public.publish_next_auto_post(boolean) TO anon, authenticated;

CREATE OR REPLACE FUNCTION public.send_chat_message(_conversation_id uuid, _content text)
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE reply text; msg text := left(trim(_content), 1000);
BEGIN
  IF msg = '' THEN RAISE EXCEPTION 'empty'; END IF;
  INSERT INTO chat_messages(conversation_id, sender_role, content) VALUES (_conversation_id, 'user', msg);
  SELECT r.reply_text INTO reply FROM auto_chat_rules r
    WHERE EXISTS (SELECT 1 FROM unnest(r.keywords) k WHERE position(lower(k) IN lower(msg)) > 0) LIMIT 1;
  reply := coalesce(reply, 'Tak for din besked! 🎧 Jeg har ikke et svar på lige det, men tjek Music-siden eller skriv igen med andre ord.');
  INSERT INTO chat_messages(conversation_id, sender_role, content) VALUES (_conversation_id, 'bot', reply);
  RETURN reply;
END $$;
REVOKE ALL ON FUNCTION public.send_chat_message(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.send_chat_message(uuid, text) TO anon, authenticated;

INSERT INTO public.auto_feed_templates(title, content) VALUES
('Fresh from the studio','New cyberpunk sounds are cooking in the studio. Stay tuned for the next drop.'),
('Production tip','Layer a soft analog pad under your lead synth to give it width and warmth.'),
('Travel diary','Every city has a rhythm. This week: late nights, neon streets and new inspiration.'),
('Behind the music','Every track starts with one sample and a lot of coffee. Here is how the latest beat began.'),
('Gear update','The rig just got a new controller — expect more live sets soon.');
INSERT INTO public.auto_chat_rules(keywords, reply_text) VALUES
('{spotify,musik,music,track}','Hør min musik på Spotify — find linket på Music-siden! 🎶'),
('{booking,book,kontakt,contact}','For booking, skriv via kontaktinfo på Jesper Jacobi-siden.'),
('{studio,gear,setup}','Mit studie-setup bliver vist under "Sessions & gear" på Music-siden.'),
('{rejse,travel,hotel}','Tjek Travel-siden for hoteller og rejseguides ✈️'),
('{hej,hello,hi,hallo}','Hej! 👋 Velkommen til Jesper Jacobi. Hvad kan jeg hjælpe med?');