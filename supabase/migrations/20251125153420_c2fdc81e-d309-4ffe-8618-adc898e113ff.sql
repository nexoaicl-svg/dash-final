-- Add Instagram configuration columns
ALTER TABLE public.config_agente
ADD COLUMN IF NOT EXISTS instagram_page_id TEXT,
ADD COLUMN IF NOT EXISTS instagram_token TEXT;

-- Add Telegram configuration columns
ALTER TABLE public.config_agente
ADD COLUMN IF NOT EXISTS telegram_bot_token TEXT;

-- Add Facebook Messenger configuration columns
ALTER TABLE public.config_agente
ADD COLUMN IF NOT EXISTS messenger_page_id TEXT,
ADD COLUMN IF NOT EXISTS messenger_token TEXT;

COMMENT ON COLUMN public.config_agente.instagram_page_id IS 'Instagram Page ID para conectar con Instagram Direct';
COMMENT ON COLUMN public.config_agente.instagram_token IS 'Token de acceso para Instagram Graph API';
COMMENT ON COLUMN public.config_agente.telegram_bot_token IS 'Token del bot de Telegram';
COMMENT ON COLUMN public.config_agente.messenger_page_id IS 'Facebook Page ID para Messenger';
COMMENT ON COLUMN public.config_agente.messenger_token IS 'Token de acceso para Facebook Messenger';
