-- Fix RLS policies for organizaciones to allow signup
DROP POLICY IF EXISTS "Permitir Insertar Organizacion" ON public.organizaciones;

-- Allow authenticated users to insert their organization
CREATE POLICY "Users can create organizations"
ON public.organizaciones
FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow users to read their own organization
CREATE POLICY "Users can read own organization"
ON public.organizaciones
FOR SELECT
TO authenticated
USING (
  id IN (
    SELECT organizacion_id 
    FROM perfiles 
    WHERE id = auth.uid()
  )
);

-- Fix perfiles policy to be more explicit
DROP POLICY IF EXISTS "Permitir Insertar Perfil" ON public.perfiles;

CREATE POLICY "Users can create own profile"
ON public.perfiles
FOR INSERT
TO authenticated
WITH CHECK (auth.uid() = id);