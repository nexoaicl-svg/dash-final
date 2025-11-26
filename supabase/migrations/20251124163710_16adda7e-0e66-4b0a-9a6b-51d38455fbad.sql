-- Enable RLS on all tables that currently lack protection
ALTER TABLE base_conocimiento ENABLE ROW LEVEL SECURITY;
ALTER TABLE bloqueos_agenda ENABLE ROW LEVEL SECURITY;
ALTER TABLE config_agente ENABLE ROW LEVEL SECURITY;
ALTER TABLE entrenamiento_ia ENABLE ROW LEVEL SECURITY;
ALTER TABLE horarios ENABLE ROW LEVEL SECURITY;
ALTER TABLE mensajes ENABLE ROW LEVEL SECURITY;
ALTER TABLE profesionales ENABLE ROW LEVEL SECURITY;
ALTER TABLE promociones ENABLE ROW LEVEL SECURITY;
ALTER TABLE servicios ENABLE ROW LEVEL SECURITY;

-- Remove dangerous public demo policies that expose all data
DROP POLICY IF EXISTS "Acceso publico demo clientes" ON clientes;
DROP POLICY IF EXISTS "Acceso publico demo organizaciones" ON organizaciones;
DROP POLICY IF EXISTS "Acceso publico demo reservas" ON reservas;

-- Add organization-scoped policies for tables that need them

-- base_conocimiento policies
CREATE POLICY "Users access own org knowledge base"
ON base_conocimiento FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- bloqueos_agenda policies
CREATE POLICY "Users access own org calendar blocks"
ON bloqueos_agenda FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- config_agente policies
CREATE POLICY "Users access own org agent config"
ON config_agente FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- entrenamiento_ia policies
CREATE POLICY "Users access own org training data"
ON entrenamiento_ia FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- horarios policies
CREATE POLICY "Users access own org schedules"
ON horarios FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- mensajes policies (critical - contains private conversations)
CREATE POLICY "Users access own org messages"
ON mensajes FOR ALL
USING (conversacion_id IN (
  SELECT id FROM conversaciones 
  WHERE organizacion_id IN (
    SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
  )
));

-- profesionales policies
CREATE POLICY "Users access own org professionals"
ON profesionales FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- promociones policies
CREATE POLICY "Users access own org promotions"
ON promociones FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));

-- servicios policies
CREATE POLICY "Users access own org services"
ON servicios FOR ALL
USING (organizacion_id IN (
  SELECT organizacion_id FROM perfiles WHERE id = auth.uid()
));