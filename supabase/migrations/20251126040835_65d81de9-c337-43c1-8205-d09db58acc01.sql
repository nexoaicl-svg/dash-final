-- Tabla para asignaciones de conversaciones a usuarios
CREATE TABLE IF NOT EXISTS public.conversation_assignments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.conversaciones(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  assigned_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(conversation_id, user_id)
);

-- Tabla para etiquetas personalizadas
CREATE TABLE IF NOT EXISTS public.labels (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  organizacion_id UUID NOT NULL REFERENCES public.organizaciones(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#3B82F6',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  UNIQUE(organizacion_id, name)
);

-- Tabla de relación entre conversaciones y etiquetas
CREATE TABLE IF NOT EXISTS public.conversation_labels (
  conversation_id UUID NOT NULL REFERENCES public.conversaciones(id) ON DELETE CASCADE,
  label_id UUID NOT NULL REFERENCES public.labels(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT now(),
  PRIMARY KEY (conversation_id, label_id)
);

-- Enable RLS
ALTER TABLE public.conversation_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.labels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_labels ENABLE ROW LEVEL SECURITY;

-- Políticas RLS para conversation_assignments
CREATE POLICY "Users manage assignments in own org"
ON public.conversation_assignments
FOR ALL
USING (
  conversation_id IN (
    SELECT id FROM public.conversaciones
    WHERE organizacion_id IN (
      SELECT organizacion_id FROM public.perfiles WHERE id = auth.uid()
    )
  )
);

-- Políticas RLS para labels
CREATE POLICY "Users manage labels in own org"
ON public.labels
FOR ALL
USING (
  organizacion_id IN (
    SELECT organizacion_id FROM public.perfiles WHERE id = auth.uid()
  )
);

-- Políticas RLS para conversation_labels
CREATE POLICY "Users manage conversation labels in own org"
ON public.conversation_labels
FOR ALL
USING (
  conversation_id IN (
    SELECT id FROM public.conversaciones
    WHERE organizacion_id IN (
      SELECT organizacion_id FROM public.perfiles WHERE id = auth.uid()
    )
  )
);

-- Índices para mejorar el rendimiento
CREATE INDEX IF NOT EXISTS idx_conversation_assignments_conversation ON public.conversation_assignments(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversation_assignments_user ON public.conversation_assignments(user_id);
CREATE INDEX IF NOT EXISTS idx_labels_organizacion ON public.labels(organizacion_id);
CREATE INDEX IF NOT EXISTS idx_conversation_labels_conversation ON public.conversation_labels(conversation_id);
CREATE INDEX IF NOT EXISTS idx_conversation_labels_label ON public.conversation_labels(label_id);

-- Habilitar realtime para las tablas nuevas
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_assignments;
ALTER PUBLICATION supabase_realtime ADD TABLE public.labels;
ALTER PUBLICATION supabase_realtime ADD TABLE public.conversation_labels;