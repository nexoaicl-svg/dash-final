-- Create function to handle new user signup
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  org_id uuid;
  org_name text;
BEGIN
  -- Extract organization name from user metadata
  org_name := NEW.raw_user_meta_data->>'nombre_negocio';
  
  -- If no org name provided, use email domain
  IF org_name IS NULL OR org_name = '' THEN
    org_name := 'Organización de ' || (NEW.raw_user_meta_data->>'nombre_completo');
  END IF;

  -- Create organization
  INSERT INTO public.organizaciones (nombre, slug)
  VALUES (
    org_name,
    lower(regexp_replace(org_name, '[^a-zA-Z0-9]+', '-', 'g'))
  )
  RETURNING id INTO org_id;

  -- Create profile
  INSERT INTO public.perfiles (id, email, nombre_completo, organizacion_id, rol)
  VALUES (
    NEW.id,
    NEW.email,
    NEW.raw_user_meta_data->>'nombre_completo',
    org_id,
    'admin'
  );

  RETURN NEW;
END;
$$;

-- Drop existing trigger if exists
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Create trigger for new user signups
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_new_user();