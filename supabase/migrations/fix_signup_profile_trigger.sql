-- Run this migration in the Supabase SQL Editor if the original schema has
-- already been applied. It replaces the auth signup trigger with a safe,
-- schema-qualified version that creates the matching public profile.

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  selected_role public.user_role;
BEGIN
  selected_role := CASE
    WHEN NEW.raw_user_meta_data ->> 'role' = 'owner' THEN 'owner'::public.user_role
    ELSE 'tenant'::public.user_role
  END;

  INSERT INTO public.profiles (id, full_name, role)
  VALUES (
    NEW.id,
    NULLIF(TRIM(NEW.raw_user_meta_data ->> 'full_name'), ''),
    selected_role
  )
  ON CONFLICT (id) DO UPDATE
  SET full_name = EXCLUDED.full_name,
      role = EXCLUDED.role;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
