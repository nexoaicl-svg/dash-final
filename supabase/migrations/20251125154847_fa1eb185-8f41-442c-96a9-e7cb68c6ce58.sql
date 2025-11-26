-- Create permissions enum with common system permissions
CREATE TYPE public.permission_type AS ENUM (
  'clientes_view',
  'clientes_edit',
  'clientes_delete',
  'conversaciones_view',
  'conversaciones_edit',
  'conversaciones_delete',
  'agenda_view',
  'agenda_edit',
  'agenda_delete',
  'servicios_view',
  'servicios_edit',
  'servicios_delete',
  'profesionales_view',
  'profesionales_edit',
  'profesionales_delete',
  'entrenamiento_view',
  'entrenamiento_edit',
  'ia_config_view',
  'ia_config_edit',
  'canales_view',
  'canales_edit',
  'analitica_view',
  'equipo_view',
  'equipo_invite',
  'equipo_manage',
  'organizacion_view',
  'organizacion_edit',
  'organizacion_delete'
);

-- Create role_permissions table
CREATE TABLE public.role_permissions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  role public.app_role NOT NULL,
  permission public.permission_type NOT NULL,
  organizacion_id UUID NOT NULL REFERENCES public.organizaciones(id) ON DELETE CASCADE,
  creado_en TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(role, permission, organizacion_id)
);

-- Enable RLS
ALTER TABLE public.role_permissions ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view permissions for their organization
CREATE POLICY "Users can view org permissions"
ON public.role_permissions
FOR SELECT
USING (
  organizacion_id IN (
    SELECT organizacion_id 
    FROM public.perfiles 
    WHERE id = auth.uid()
  )
);

-- Policy: Admins can manage permissions
CREATE POLICY "Admins can manage permissions"
ON public.role_permissions
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()
    AND organizacion_id = role_permissions.organizacion_id
    AND role = 'admin'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid()
    AND organizacion_id = role_permissions.organizacion_id
    AND role = 'admin'
  )
);

-- Create function to check if user has a specific permission
CREATE OR REPLACE FUNCTION public.has_permission(
  _user_id UUID,
  _permission public.permission_type,
  _org_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    INNER JOIN public.role_permissions rp 
      ON ur.role = rp.role 
      AND ur.organizacion_id = rp.organizacion_id
    WHERE ur.user_id = _user_id
      AND rp.permission = _permission
      AND ur.organizacion_id = _org_id
  )
$$;

-- Insert default permissions for admin role (admins get all permissions)
INSERT INTO public.role_permissions (role, permission, organizacion_id)
SELECT 
  'admin'::app_role,
  perm::permission_type,
  o.id
FROM 
  public.organizaciones o,
  unnest(enum_range(NULL::permission_type)) AS perm
ON CONFLICT DO NOTHING;

-- Insert default permissions for agente role (limited permissions)
INSERT INTO public.role_permissions (role, permission, organizacion_id)
SELECT 
  'agente'::app_role,
  perm::permission_type,
  o.id
FROM 
  public.organizaciones o,
  unnest(ARRAY[
    'clientes_view',
    'clientes_edit',
    'conversaciones_view',
    'conversaciones_edit',
    'agenda_view',
    'agenda_edit',
    'servicios_view',
    'analitica_view'
  ]::permission_type[]) AS perm
ON CONFLICT DO NOTHING;