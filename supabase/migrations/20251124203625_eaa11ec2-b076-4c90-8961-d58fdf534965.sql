-- Create enum for roles
CREATE TYPE public.app_role AS ENUM ('admin', 'agente');

-- Create user_roles table
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role public.app_role NOT NULL,
  organizacion_id UUID REFERENCES public.organizaciones(id) ON DELETE CASCADE NOT NULL,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE (user_id, organizacion_id, role)
);

-- Enable RLS
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- Create security definer function to check roles
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role, _org_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND organizacion_id = _org_id
  )
$$;

-- RLS Policies for user_roles
CREATE POLICY "Users can view their own roles"
ON public.user_roles
FOR SELECT
TO authenticated
USING (auth.uid() = user_id);

CREATE POLICY "Admins can manage roles in their organization"
ON public.user_roles
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
    AND ur.organizacion_id = user_roles.organizacion_id
    AND ur.role = 'admin'
  )
);

-- Function to handle invitation acceptance
CREATE OR REPLACE FUNCTION public.handle_invitation_acceptance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_profile RECORD;
BEGIN
  -- When invitation is accepted, create user_role
  IF NEW.estado = 'aceptada' AND OLD.estado = 'pendiente' THEN
    -- Get the user profile for this email
    SELECT * INTO user_profile
    FROM public.perfiles
    WHERE email = NEW.email;
    
    IF user_profile.id IS NOT NULL THEN
      -- Insert role for the user
      INSERT INTO public.user_roles (user_id, role, organizacion_id)
      VALUES (user_profile.id, NEW.rol::public.app_role, NEW.organizacion_id)
      ON CONFLICT (user_id, organizacion_id, role) DO NOTHING;
      
      -- Update user profile to link to organization if not already linked
      UPDATE public.perfiles
      SET organizacion_id = NEW.organizacion_id,
          rol = NEW.rol
      WHERE id = user_profile.id
      AND organizacion_id IS NULL;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Create trigger for invitation acceptance
CREATE TRIGGER on_invitation_accepted
  AFTER UPDATE ON public.invitaciones_equipo
  FOR EACH ROW
  EXECUTE FUNCTION public.handle_invitation_acceptance();