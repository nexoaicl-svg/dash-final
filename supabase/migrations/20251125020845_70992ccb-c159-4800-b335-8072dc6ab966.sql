-- Create storage bucket for knowledge base documents (if not exists)
INSERT INTO storage.buckets (id, name, public)
VALUES ('base_conocimiento', 'base_conocimiento', false)
ON CONFLICT (id) DO NOTHING;

-- Storage policies for base_conocimiento bucket
DROP POLICY IF EXISTS "Users can view their org files" ON storage.objects;
DROP POLICY IF EXISTS "Users can upload to their org folder" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their org files" ON storage.objects;

CREATE POLICY "Users can view their org files"
ON storage.objects
FOR SELECT
USING (
  bucket_id = 'base_conocimiento' 
  AND (storage.foldername(name))[1] IN (
    SELECT organizacion_id::text FROM perfiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Users can upload to their org folder"
ON storage.objects
FOR INSERT
WITH CHECK (
  bucket_id = 'base_conocimiento' 
  AND (storage.foldername(name))[1] IN (
    SELECT organizacion_id::text FROM perfiles WHERE id = auth.uid()
  )
);

CREATE POLICY "Users can delete their org files"
ON storage.objects
FOR DELETE
USING (
  bucket_id = 'base_conocimiento' 
  AND (storage.foldername(name))[1] IN (
    SELECT organizacion_id::text FROM perfiles WHERE id = auth.uid()
  )
);