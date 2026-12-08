DROP POLICY IF EXISTS "Anyone sends contact" ON public.contact_messages;
CREATE POLICY "Anyone sends valid contact" ON public.contact_messages FOR INSERT TO anon, authenticated
WITH CHECK (
  length(btrim(name)) BETWEEN 1 AND 120
  AND length(email) BETWEEN 3 AND 254 AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
  AND topic IN ('collaboration','business','music','media')
  AND length(btrim(message)) BETWEEN 1 AND 4000
);