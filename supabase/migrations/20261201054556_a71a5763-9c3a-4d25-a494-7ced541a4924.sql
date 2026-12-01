DROP POLICY IF EXISTS "Public reads hooks" ON public.drama_hooks;
DROP POLICY IF EXISTS "Public reads angles" ON public.drama_angles;
REVOKE SELECT ON public.drama_hooks, public.drama_angles FROM anon;