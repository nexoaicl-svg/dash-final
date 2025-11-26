-- Eliminar las vistas existentes con SECURITY DEFINER
DROP VIEW IF EXISTS public.analytics_ai_performance CASCADE;
DROP VIEW IF EXISTS public.analytics_funnel CASCADE;
DROP VIEW IF EXISTS public.analytics_revenue CASCADE;
DROP VIEW IF EXISTS public.dashboard_agenda_detalle CASCADE;
DROP VIEW IF EXISTS public.dashboard_billing_info CASCADE;

-- Recrear las vistas SIN security definer
-- Vista de rendimiento de IA
CREATE VIEW public.analytics_ai_performance AS
SELECT 
  c.organizacion_id,
  COUNT(DISTINCT c.id) AS total_chats,
  COUNT(m.id) AS total_mensajes,
  COUNT(DISTINCT CASE WHEN c.ia_activa = true THEN c.id END) AS resolucion_ia,
  COUNT(DISTINCT r.id) FILTER (WHERE r.agendado_por_ia = true) AS citas_por_ia
FROM conversaciones c
LEFT JOIN mensajes m ON m.conversacion_id = c.id
LEFT JOIN reservas r ON r.cliente_id = c.cliente_id
GROUP BY c.organizacion_id;

-- Vista de funnel de ventas (corregida para evitar ambigüedad)
CREATE VIEW public.analytics_funnel AS
SELECT 
  c.organizacion_id,
  COUNT(*) AS paso_1_contactos,
  COUNT(*) FILTER (WHERE c.calificacion IN ('caliente', 'tibio')) AS paso_2_calificados,
  COUNT(DISTINCT r.id) AS paso_3_agendados,
  COUNT(*) FILTER (WHERE c.calificacion = 'cliente') AS paso_4_clientes_reales
FROM clientes c
LEFT JOIN reservas r ON r.cliente_id = c.id
GROUP BY c.organizacion_id;

-- Vista de ingresos
CREATE VIEW public.analytics_revenue AS
SELECT 
  r.organizacion_id,
  date_trunc('month', r.fecha_inicio) AS mes,
  COUNT(*) AS total_citas,
  COUNT(*) FILTER (WHERE r.agendado_por_ia = true) AS origen_ia,
  COUNT(*) FILTER (WHERE r.agendado_por_ia = false) AS origen_manual,
  COALESCE(SUM(s.precio), 0) AS ingresos_estimados
FROM reservas r
LEFT JOIN servicios s ON s.id = r.servicio_id
WHERE r.estado IN ('confirmada', 'completada')
GROUP BY r.organizacion_id, date_trunc('month', r.fecha_inicio);

-- Vista de detalle de agenda
CREATE VIEW public.dashboard_agenda_detalle AS
SELECT 
  r.id,
  r.organizacion_id,
  r.fecha_inicio,
  r.fecha_fin,
  r.estado,
  r.agendado_por_ia,
  p.id AS recurso_id,
  p.nombre AS recurso_nombre,
  s.nombre AS servicio_nombre,
  s.color AS servicio_color,
  c.nombre AS cliente_nombre,
  c.telefono AS cliente_telefono
FROM reservas r
LEFT JOIN profesionales p ON p.id = r.profesional_id
LEFT JOIN servicios s ON s.id = r.servicio_id
LEFT JOIN clientes c ON c.id = r.cliente_id;

-- Vista de información de facturación
CREATE VIEW public.dashboard_billing_info AS
SELECT 
  o.id AS organizacion_id,
  o.nombre,
  o.plan_name,
  o.subscription_status,
  o.periodo_fin
FROM organizaciones o;

-- Habilitar security_invoker en las vistas para que se ejecuten con permisos del usuario
ALTER VIEW public.analytics_ai_performance SET (security_invoker = true);
ALTER VIEW public.analytics_funnel SET (security_invoker = true);
ALTER VIEW public.analytics_revenue SET (security_invoker = true);
ALTER VIEW public.dashboard_agenda_detalle SET (security_invoker = true);
ALTER VIEW public.dashboard_billing_info SET (security_invoker = true);