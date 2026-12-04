CREATE TABLE public.wardrobe_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  category text NOT NULL CHECK (category IN ('jackets','shirts','trousers','shoes','watches')),
  name text NOT NULL CHECK (length(btrim(name)) BETWEEN 1 AND 80),
  style text NOT NULL DEFAULT 'classic',
  color text NOT NULL DEFAULT '#17191d' CHECK (color ~ '^#[0-9a-fA-F]{6}$'),
  finish text NOT NULL DEFAULT 'matte' CHECK (finish IN ('matte','leather','metal','knit')),
  sort_order integer NOT NULL DEFAULT 0,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.wardrobe_items TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.wardrobe_items TO authenticated;
GRANT ALL ON public.wardrobe_items TO service_role;
ALTER TABLE public.wardrobe_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Public reads active wardrobe" ON public.wardrobe_items FOR SELECT TO anon, authenticated USING (active = true);
CREATE POLICY "Admin reads all wardrobe" ON public.wardrobe_items FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Admin manages wardrobe" ON public.wardrobe_items FOR ALL TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));
CREATE TRIGGER wardrobe_items_updated_at BEFORE UPDATE ON public.wardrobe_items FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();
ALTER PUBLICATION supabase_realtime ADD TABLE public.wardrobe_items;
INSERT INTO public.wardrobe_items (category,name,style,color,finish,sort_order) VALUES
('jackets','Obsidian Leather Jacket','biker','#15161a','leather',1),
('jackets','Long Gallery Coat','coat','#101114','matte',2),
('jackets','Platinum Bomber','bomber','#aeb4bc','matte',3),
('shirts','Black Tee','tee','#111215','knit',1),
('shirts','Apple White Shirt','shirt','#f5f5f2','matte',2),
('shirts','Graphite Turtleneck','turtleneck','#34383e','knit',3),
('trousers','Slim Black Trousers','slim','#111215','matte',1),
('trousers','Cool Grey Tailored','tailored','#858b93','matte',2),
('trousers','Titanium Cargo','cargo','#34383e','matte',3),
('shoes','Black Chelsea Boots','boots','#15161a','leather',1),
('shoes','White Sneakers','sneakers','#f5f5f2','leather',2),
('shoes','Graphite Derbies','derby','#34383e','leather',3),
('watches','Platinum Chronograph','chrono','#d5d8dc','metal',1),
('watches','Stealth Diver','diver','#17191d','metal',2),
('watches','Silver Dress Watch','dress','#aeb4bc','metal',3);