-- Agregar columnas de suscripción a la tabla organizaciones
ALTER TABLE public.organizaciones
ADD COLUMN IF NOT EXISTS plan_name text DEFAULT 'starter',
ADD COLUMN IF NOT EXISTS subscription_status text DEFAULT 'trial',
ADD COLUMN IF NOT EXISTS stripe_customer_id text,
ADD COLUMN IF NOT EXISTS stripe_subscription_id text;