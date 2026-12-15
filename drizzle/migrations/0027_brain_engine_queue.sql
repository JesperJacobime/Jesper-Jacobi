CREATE TABLE public.social_accounts (
 platform text PRIMARY KEY CHECK (platform IN ('bluesky','threads','instagram')),
 handle text, enabled boolean NOT NULL DEFAULT false, auto_publish boolean NOT NULL DEFAULT false,
 last_check_at timestamptz, last_check_ok boolean, last_check_note text,
 updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.content_queue (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 source_type text NOT NULL CHECK (source_type IN ('essay','take','quote','manual')),
 source_id uuid,
 body text NOT NULL CHECK (char_length(body) BETWEEN 1 AND 4000),
 link_url text, image_path text,
 status text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','scheduled','sent','failed','cancelled')),
 scheduled_for timestamptz, approved_by uuid, approved_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(), updated_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (source_type, source_id)
);
CREATE INDEX content_queue_status_idx ON public.content_queue (status, created_at DESC);
CREATE TABLE public.content_deliveries (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 queue_id uuid NOT NULL REFERENCES public.content_queue(id) ON DELETE CASCADE,
 platform text NOT NULL REFERENCES public.social_accounts(platform),
 status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','sending','sent','failed','cancelled')),
 attempts integer NOT NULL DEFAULT 0, next_retry_at timestamptz,
 external_url text, last_error text, sent_at timestamptz,
 created_at timestamptz NOT NULL DEFAULT now(),
 UNIQUE (queue_id, platform)
);
CREATE INDEX content_deliveries_platform_idx ON public.content_deliveries (platform);
CREATE INDEX content_deliveries_due_idx ON public.content_deliveries (next_retry_at) WHERE status IN ('pending','failed');
CREATE TABLE public.delivery_logs (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 delivery_id uuid NOT NULL REFERENCES public.content_deliveries(id) ON DELETE CASCADE,
 attempt integer NOT NULL, ok boolean NOT NULL, note text,
 created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX delivery_logs_delivery_idx ON public.delivery_logs (delivery_id, created_at DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.social_accounts, public.content_queue, public.content_deliveries, public.delivery_logs TO authenticated;
GRANT ALL ON public.social_accounts, public.content_queue, public.content_deliveries, public.delivery_logs TO service_role;
ALTER TABLE public.social_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_queue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_deliveries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.delivery_logs ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admin manages social accounts" ON public.social_accounts FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()),'admin'))) WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Admin manages content queue" ON public.content_queue FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()),'admin'))) WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Admin manages content deliveries" ON public.content_deliveries FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()),'admin'))) WITH CHECK ((select public.has_role((select auth.uid()),'admin')));
CREATE POLICY "Admin manages delivery logs" ON public.delivery_logs FOR ALL TO authenticated USING ((select public.has_role((select auth.uid()),'admin'))) WITH CHECK ((select public.has_role((select auth.uid()),'admin')));

INSERT INTO public.social_accounts (platform) VALUES ('bluesky'),('threads'),('instagram');

CREATE FUNCTION public.queue_published_essay() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 IF NEW.published AND (TG_OP = 'INSERT' OR NOT OLD.published) THEN
  INSERT INTO public.content_queue (source_type, source_id, body, link_url, image_path)
  VALUES ('essay', NEW.id, left(NEW.title || CASE WHEN NEW.excerpt <> '' THEN E'\n\n' || NEW.excerpt ELSE '' END, 4000), 'https://jesperjacobi.com/blog/' || NEW.slug, NEW.cover_url)
  ON CONFLICT (source_type, source_id) DO NOTHING;
 END IF;
 RETURN NEW;
END $$;
CREATE FUNCTION public.queue_live_take() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
 INSERT INTO public.content_queue (source_type, source_id, body, link_url)
 VALUES ('take', NEW.id, left(NEW.content, 4000), 'https://jesperjacobi.com/pulse/' || NEW.slug)
 ON CONFLICT (source_type, source_id) DO NOTHING;
 RETURN NEW;
END $$;
REVOKE EXECUTE ON FUNCTION public.queue_published_essay(), public.queue_live_take() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER posts_queue_essay AFTER INSERT OR UPDATE OF published ON public.posts FOR EACH ROW EXECUTE FUNCTION public.queue_published_essay();
CREATE TRIGGER live_feed_queue_take AFTER INSERT ON public.live_feed_posts FOR EACH ROW EXECUTE FUNCTION public.queue_live_take();

-- Approval is the only way deliveries are created: administrators only, enabled channels only.
CREATE FUNCTION public.approve_content(_id uuid, _scheduled_for timestamptz DEFAULT NULL) RETURNS public.content_queue LANGUAGE plpgsql SET search_path = public AS $$
DECLARE r public.content_queue;
BEGIN
 IF NOT coalesce(public.has_role(auth.uid(),'admin'), false) THEN RAISE EXCEPTION 'not allowed'; END IF;
 UPDATE public.content_queue
  SET status = CASE WHEN _scheduled_for IS NOT NULL AND _scheduled_for > now() THEN 'scheduled' ELSE 'approved' END,
      scheduled_for = _scheduled_for, approved_by = auth.uid(), approved_at = now(), updated_at = now()
  WHERE id = _id AND status IN ('draft','failed','cancelled') RETURNING * INTO r;
 IF r.id IS NULL THEN RAISE EXCEPTION 'This post cannot be approved in its current state'; END IF;
 INSERT INTO public.content_deliveries (queue_id, platform, next_retry_at)
  SELECT r.id, a.platform, coalesce(_scheduled_for, now()) FROM public.social_accounts a WHERE a.enabled
  ON CONFLICT (queue_id, platform) DO UPDATE SET status = 'pending', next_retry_at = excluded.next_retry_at
  WHERE public.content_deliveries.status IN ('failed','cancelled');
 RETURN r;
END $$;
REVOKE EXECUTE ON FUNCTION public.approve_content(uuid, timestamptz) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.approve_content(uuid, timestamptz) TO authenticated, service_role;

INSERT INTO public.content_queue (source_type, source_id, body, link_url, image_path)
 SELECT 'essay', id, left(title || CASE WHEN excerpt <> '' THEN E'\n\n' || excerpt ELSE '' END, 4000), 'https://jesperjacobi.com/blog/' || slug, cover_url
 FROM public.posts WHERE published;