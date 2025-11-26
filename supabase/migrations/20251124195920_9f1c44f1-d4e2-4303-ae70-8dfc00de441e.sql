-- Add tags column to conversaciones table
ALTER TABLE conversaciones 
ADD COLUMN etiquetas text[] DEFAULT '{}'::text[];