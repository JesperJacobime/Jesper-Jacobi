ALTER TABLE public.live_feed_posts
  DROP COLUMN IF EXISTS x_posted_at,
  DROP COLUMN IF EXISTS x_post_id;