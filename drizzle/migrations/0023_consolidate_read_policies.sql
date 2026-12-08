-- Feed posts are publicly readable; administrators need separate write policies only.
DROP POLICY "Admin manages feed" ON public.feed_posts;
CREATE POLICY "Admin inserts feed" ON public.feed_posts FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin updates feed" ON public.feed_posts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin deletes feed" ON public.feed_posts FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Live Pulse is publicly readable; administrators need separate write policies only.
DROP POLICY "Admin manages live feed" ON public.live_feed_posts;
CREATE POLICY "Admin inserts live feed" ON public.live_feed_posts FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin updates live feed" ON public.live_feed_posts FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin deletes live feed" ON public.live_feed_posts FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Preserve public published-post reads and administrator draft access with one policy per role.
DROP POLICY "Admin reads all" ON public.posts;
DROP POLICY "Public reads published" ON public.posts;
CREATE POLICY "Public reads published" ON public.posts FOR SELECT TO anon USING (published = true);
CREATE POLICY "Authenticated reads posts" ON public.posts FOR SELECT TO authenticated USING (published = true OR public.has_role(auth.uid(), 'admin'));

-- Preserve public active-item reads and administrator access to every wardrobe item.
DROP POLICY "Admin manages wardrobe" ON public.wardrobe_items;
DROP POLICY "Admin reads all wardrobe" ON public.wardrobe_items;
DROP POLICY "Public reads active wardrobe" ON public.wardrobe_items;
CREATE POLICY "Admin inserts wardrobe" ON public.wardrobe_items FOR INSERT TO authenticated WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin updates wardrobe" ON public.wardrobe_items FOR UPDATE TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Admin deletes wardrobe" ON public.wardrobe_items FOR DELETE TO authenticated USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY "Public reads active wardrobe" ON public.wardrobe_items FOR SELECT TO anon USING (active = true);
CREATE POLICY "Authenticated reads wardrobe" ON public.wardrobe_items FOR SELECT TO authenticated USING (active = true OR public.has_role(auth.uid(), 'admin'));