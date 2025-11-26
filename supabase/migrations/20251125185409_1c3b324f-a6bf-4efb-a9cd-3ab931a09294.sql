-- Agregar columnas para información de Instagram en config_agente
ALTER TABLE public.config_agente 
ADD COLUMN IF NOT EXISTS instagram_page_name TEXT,
ADD COLUMN IF NOT EXISTS instagram_username TEXT,
ADD COLUMN IF NOT EXISTS instagram_connected_at TIMESTAMP WITH TIME ZONE;

-- Crear índice para búsquedas más rápidas
CREATE INDEX IF NOT EXISTS idx_config_agente_instagram_page_id 
ON public.config_agente(instagram_page_id) 
WHERE instagram_page_id IS NOT NULL;