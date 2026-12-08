DROP TRIGGER IF EXISTS on_auth_user_created_admin ON auth.users;
DROP FUNCTION IF EXISTS public.grant_first_admin();
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $$ SELECT _user_id IS NOT NULL AND _user_id = auth.uid() AND EXISTS (SELECT 1 FROM public.user_roles WHERE user_id=_user_id AND role=_role) $$;