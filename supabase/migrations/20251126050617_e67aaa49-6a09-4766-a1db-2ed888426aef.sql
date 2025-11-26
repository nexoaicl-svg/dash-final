-- Create waiting_list table
CREATE TABLE public.waiting_list (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  reserva_id_cancelada UUID REFERENCES public.reservas(id) ON DELETE SET NULL,
  cliente_id UUID NOT NULL REFERENCES public.clientes(id) ON DELETE CASCADE,
  profesional_id UUID REFERENCES public.profesionales(id) ON DELETE CASCADE,
  servicio_id UUID REFERENCES public.servicios(id) ON DELETE CASCADE,
  fecha_deseada TIMESTAMP WITH TIME ZONE NOT NULL,
  fecha_hora_exacta TIMESTAMP WITH TIME ZONE,
  organizacion_id UUID NOT NULL REFERENCES public.organizaciones(id) ON DELETE CASCADE,
  estado TEXT NOT NULL DEFAULT 'esperando',
  notificado_en TIMESTAMP WITH TIME ZONE,
  expira_en TIMESTAMP WITH TIME ZONE,
  creado_en TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.waiting_list ENABLE ROW LEVEL SECURITY;

-- RLS Policy
CREATE POLICY "Users access own org waiting list"
ON public.waiting_list
FOR ALL
USING (
  organizacion_id IN (
    SELECT organizacion_id FROM public.perfiles WHERE id = auth.uid()
  )
);

-- Index for performance
CREATE INDEX idx_waiting_list_fecha ON public.waiting_list(fecha_deseada, estado);
CREATE INDEX idx_waiting_list_org ON public.waiting_list(organizacion_id, estado);