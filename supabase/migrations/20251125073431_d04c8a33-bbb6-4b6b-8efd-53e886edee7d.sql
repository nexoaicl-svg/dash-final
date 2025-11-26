-- Update handle_new_user function to set periodo_fin (trial end date)
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  org_id uuid;
  org_name text;
  trial_end_date timestamp with time zone;
BEGIN
  -- Extract organization name from user metadata
  org_name := NEW.raw_user_meta_data->>'nombre_negocio';
  
  -- If no org name provided, use email domain
  IF org_name IS NULL OR org_name = '' THEN
    org_name := 'Organización de ' || (NEW.raw_user_meta_data->>'nombre_completo');
  END IF;

  -- Calculate trial end date (14 days from now)
  trial_end_date := NOW() + INTERVAL '14 days';

  -- Create organization with trial period
  INSERT INTO public.organizaciones (nombre, slug, periodo_fin, subscription_status)
  VALUES (
    org_name,
    lower(regexp_replace(org_name, '[^a-zA-Z0-9]+', '-', 'g')),
    trial_end_date,
    'trial'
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
$function$;