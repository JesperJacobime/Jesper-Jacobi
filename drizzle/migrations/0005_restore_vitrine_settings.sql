CREATE TABLE public.vitrine_settings (
  id int PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  portrait_url text,
  light text NOT NULL DEFAULT 'white' CHECK (light IN ('white','champagne','noir')),
  depth int NOT NULL DEFAULT 26 CHECK (depth BETWEEN 0 AND 55),
  life int NOT NULL DEFAULT 75 CHECK (life BETWEEN 0 AND 100),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.vitrine_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.vitrine_settings TO authenticated;
GRANT ALL ON public.vitrine_settings TO service_role;
ALTER TABLE public.vitrine_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads vitrine" ON public.vitrine_settings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Admin inserts vitrine" ON public.vitrine_settings FOR INSERT TO authenticated WITH CHECK (has_role(auth.uid(),'admin'));
CREATE POLICY "Admin updates vitrine" ON public.vitrine_settings FOR UPDATE TO authenticated USING (has_role(auth.uid(),'admin')) WITH CHECK (has_role(auth.uid(),'admin'));
CREATE TRIGGER vitrine_settings_updated_at BEFORE UPDATE ON public.vitrine_settings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();
INSERT INTO public.vitrine_settings (id) VALUES (1);
CREATE POLICY "Admin uploads vitrine" ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id = 'vitrine' AND has_role(auth.uid(),'admin'));
CREATE POLICY "Admin updates vitrine files" ON storage.objects FOR UPDATE TO authenticated USING (bucket_id = 'vitrine' AND has_role(auth.uid(),'admin'));
CREATE POLICY "Admin deletes vitrine files" ON storage.objects FOR DELETE TO authenticated USING (bucket_id = 'vitrine' AND has_role(auth.uid(),'admin'));