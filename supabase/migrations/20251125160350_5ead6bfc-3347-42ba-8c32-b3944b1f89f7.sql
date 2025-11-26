-- Create audit log table for permission changes
CREATE TABLE public.permission_audit_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  accion TEXT NOT NULL CHECK (accion IN ('crear', 'eliminar')),
  role public.app_role NOT NULL,
  permission public.permission_type NOT NULL,
  organizacion_id UUID NOT NULL REFERENCES public.organizaciones(id) ON DELETE CASCADE,
  usuario_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE SET NULL,
  usuario_email TEXT,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT now() NOT NULL
);

-- Enable RLS
ALTER TABLE public.permission_audit_log ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view audit logs for their organization
CREATE POLICY "Users can view org audit logs"
ON public.permission_audit_log
FOR SELECT
USING (
  organizacion_id IN (
    SELECT organizacion_id 
    FROM public.perfiles 
    WHERE id = auth.uid()
  )
);

-- Create index for faster queries
CREATE INDEX idx_permission_audit_log_org_created 
ON public.permission_audit_log(organizacion_id, creado_en DESC);

-- Create trigger function to log permission changes
CREATE OR REPLACE FUNCTION public.log_permission_change()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_email TEXT;
BEGIN
  -- Get user email from profiles table
  SELECT email INTO user_email
  FROM public.perfiles
  WHERE id = auth.uid();

  IF TG_OP = 'INSERT' THEN
    INSERT INTO public.permission_audit_log (
      accion,
      role,
      permission,
      organizacion_id,
      usuario_id,
      usuario_email
    ) VALUES (
      'crear',
      NEW.role,
      NEW.permission,
      NEW.organizacion_id,
      auth.uid(),
      user_email
    );
    RETURN NEW;
  ELSIF TG_OP = 'DELETE' THEN
    INSERT INTO public.permission_audit_log (
      accion,
      role,
      permission,
      organizacion_id,
      usuario_id,
      usuario_email
    ) VALUES (
      'eliminar',
      OLD.role,
      OLD.permission,
      OLD.organizacion_id,
      auth.uid(),
      user_email
    );
    RETURN OLD;
  END IF;
  
  RETURN NULL;
END;
$$;

-- Create trigger on role_permissions table
CREATE TRIGGER permission_changes_audit_trigger
AFTER INSERT OR DELETE ON public.role_permissions
FOR EACH ROW
EXECUTE FUNCTION public.log_permission_change();