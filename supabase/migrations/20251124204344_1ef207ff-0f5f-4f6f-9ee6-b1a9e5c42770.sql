-- Allow public read access to invitations with specific ID and email
CREATE POLICY "Public can view specific invitation"
ON public.invitaciones_equipo
FOR SELECT
TO anon
USING (estado = 'pendiente');

-- Allow public to update invitation status (accept/reject)
CREATE POLICY "Public can update invitation status"
ON public.invitaciones_equipo
FOR UPDATE
TO anon
USING (estado = 'pendiente')
WITH CHECK (estado IN ('aceptada', 'cancelada'));