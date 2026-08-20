-- Apply this in the Supabase SQL Editor after the initial schema migration.
-- It creates the storage bucket and lets owners manage images for their own properties.

INSERT INTO storage.buckets (id, name, public)
VALUES ('property-images', 'property-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

ALTER TABLE public.property_images
  ADD COLUMN IF NOT EXISTS storage_path TEXT;

DROP POLICY IF EXISTS "Public property images are readable" ON storage.objects;
DROP POLICY IF EXISTS "Authenticated users can upload property images" ON storage.objects;
DROP POLICY IF EXISTS "Users can delete their uploaded property images" ON storage.objects;

CREATE POLICY "Public property images are readable"
ON storage.objects FOR SELECT
USING (bucket_id = 'property-images');

CREATE POLICY "Authenticated users can upload property images"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'property-images' AND (storage.foldername(name))[1] = auth.uid()::text);

CREATE POLICY "Users can delete their uploaded property images"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'property-images' AND (storage.foldername(name))[1] = auth.uid()::text);
