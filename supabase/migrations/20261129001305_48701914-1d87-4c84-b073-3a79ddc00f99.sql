CREATE OR REPLACE FUNCTION public.send_chat_message(_conversation_id uuid, _content text)
 RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public'
AS $function$
DECLARE reply text; msg text := left(trim(_content), 1000); lmsg text; cat text; p feed_posts; take text;
BEGIN
  IF msg = '' THEN RAISE EXCEPTION 'empty'; END IF;
  lmsg := lower(msg);
  INSERT INTO chat_messages(conversation_id, sender_role, content) VALUES (_conversation_id, 'user', msg);
  SELECT r.reply_text INTO reply FROM auto_chat_rules r
    WHERE EXISTS (SELECT 1 FROM unnest(r.keywords) k WHERE position(lower(k) IN lmsg) > 0) LIMIT 1;
  IF reply IS NULL THEN
    cat := CASE
      WHEN lmsg ~ '(musik|music|spotify|track|release|artist|label|studio|beat)' THEN 'music'
      WHEN lmsg ~ '(kode|code|coding|tech|ai|app|web|dev|program|software)' THEN 'programming'
      WHEN lmsg ~ '(rejse|travel|flight|fly|hotel|points|point|nomad)' THEN 'travel-hacking'
      ELSE NULL END;
    -- 1) a recent analysis sharing a word (4+ letters) with the question
    SELECT f.* INTO p FROM feed_posts f
      WHERE EXISTS (SELECT 1 FROM regexp_split_to_table(lmsg, '[^[:alnum:]æøå]+') w
                    WHERE length(w) >= 4 AND (position(w IN lower(f.title)) > 0 OR position(w IN lower(f.content)) > 0))
      ORDER BY f.created_at DESC LIMIT 1;
    -- 2) else the newest analysis in the matching topic, 3) else the newest overall
    IF p.id IS NULL AND cat IS NOT NULL THEN
      SELECT f.* INTO p FROM feed_posts f WHERE f.category = cat ORDER BY f.created_at DESC LIMIT 1;
    END IF;
    IF p.id IS NULL THEN SELECT f.* INTO p FROM feed_posts f ORDER BY f.created_at DESC LIMIT 1; END IF;
    IF p.id IS NOT NULL THEN
      take := substring(p.content FROM 'Jesper''s take: ([^\n]+)');
      reply := 'Jesper Jacobi her 🎧 I min seneste analyse, "' || left(p.title, 140) || '", var min pointe: '
        || coalesce(take, left(regexp_replace(p.content, '\s+', ' ', 'g'), 260) || '…')
        || ' Læs hele analysen i Live-feedet.';
    END IF;
  END IF;
  reply := coalesce(reply, 'Tak for din besked! 🎧 — Jesper Jacobi. Tjek Music-siden eller skriv igen med andre ord.');
  INSERT INTO chat_messages(conversation_id, sender_role, content) VALUES (_conversation_id, 'bot', reply);
  RETURN reply;
END $function$;