CREATE TABLE public.avatar_projects (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 name text NOT NULL DEFAULT 'Jesper Jacobi — Edition 01',
 model_path text,
 photo_path text,
 config jsonb NOT NULL DEFAULT '{"light":"PLATINUM SHOWROOM","autoRotate":true,"playing":true,"animation":0,"wardrobe":{},"proportions":{"height":1,"shoulders":1,"torso":1,"headScale":1}}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.avatar_projects TO authenticated;
GRANT ALL ON public.avatar_projects TO service_role;
ALTER TABLE public.avatar_projects ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Administrators manage avatar projects" ON public.avatar_projects FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER avatar_projects_updated_at BEFORE UPDATE ON public.avatar_projects FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
CREATE TABLE public.showroom_settings (
 id integer PRIMARY KEY DEFAULT 1,
 model_path text,
 title text NOT NULL DEFAULT 'JESPER JACOBI', edition text NOT NULL DEFAULT 'EDITION 01',
 config jsonb NOT NULL DEFAULT '{"light":"PLATINUM SHOWROOM","autoRotate":true,"playing":true,"animation":0,"wardrobe":{},"proportions":{"height":1,"shoulders":1,"torso":1,"headScale":1}}'::jsonb,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.showroom_settings TO anon, authenticated;
GRANT INSERT, UPDATE ON public.showroom_settings TO authenticated;
GRANT ALL ON public.showroom_settings TO service_role;
ALTER TABLE public.showroom_settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public showroom display" ON public.showroom_settings FOR SELECT TO anon, authenticated USING (id=1);
CREATE POLICY "Administrators create showroom display" ON public.showroom_settings FOR INSERT TO authenticated WITH CHECK (id=1 AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Administrators update showroom display" ON public.showroom_settings FOR UPDATE TO authenticated USING (id=1 AND public.has_role(auth.uid(),'admin')) WITH CHECK (id=1 AND public.has_role(auth.uid(),'admin'));
CREATE TRIGGER showroom_settings_updated_at BEFORE UPDATE ON public.showroom_settings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
INSERT INTO public.showroom_settings (id) VALUES (1);
CREATE POLICY "Administrators manage studio files" ON storage.objects FOR ALL TO authenticated USING (bucket_id='avatar-studio' AND public.has_role(auth.uid(),'admin')) WITH CHECK (bucket_id='avatar-studio' AND public.has_role(auth.uid(),'admin'));
CREATE POLICY "Public reads selected showroom model only" ON storage.objects FOR SELECT TO anon, authenticated USING (bucket_id='avatar-studio' AND name LIKE 'models/%.glb' AND EXISTS (SELECT 1 FROM public.showroom_settings s WHERE s.id=1 AND s.model_path=name));