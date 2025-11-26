-- Create payment history table
CREATE TABLE public.historial_pagos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  organizacion_id uuid NOT NULL REFERENCES public.organizaciones(id) ON DELETE CASCADE,
  monto numeric NOT NULL,
  moneda text NOT NULL DEFAULT 'USD',
  plan_name text NOT NULL,
  estado text NOT NULL DEFAULT 'completado',
  fecha_pago timestamp with time zone NOT NULL DEFAULT now(),
  stripe_payment_id text,
  metodo_pago text,
  notas text,
  creado_en timestamp with time zone DEFAULT now()
);

-- Enable RLS on payment history
ALTER TABLE public.historial_pagos ENABLE ROW LEVEL SECURITY;

-- Create policy for users to view their organization's payment history
CREATE POLICY "Users can view own org payment history"
ON public.historial_pagos
FOR SELECT
TO authenticated
USING (
  organizacion_id IN (
    SELECT organizacion_id
    FROM public.perfiles
    WHERE id = auth.uid()
  )
);

-- Create policy for inserting payment records (will be used by payment webhook)
CREATE POLICY "Service can insert payment records"
ON public.historial_pagos
FOR INSERT
TO authenticated
WITH CHECK (
  organizacion_id IN (
    SELECT organizacion_id
    FROM public.perfiles
    WHERE id = auth.uid()
  )
);

-- Create index for faster queries
CREATE INDEX idx_historial_pagos_org ON public.historial_pagos(organizacion_id);
CREATE INDEX idx_historial_pagos_fecha ON public.historial_pagos(fecha_pago DESC);