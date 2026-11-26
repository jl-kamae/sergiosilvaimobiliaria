ALTER TABLE public.site_settings ADD COLUMN public_content jsonb NOT NULL DEFAULT '{}'::jsonb;
GRANT SELECT(public_content) ON public.site_settings TO anon;
CREATE POLICY property_photos_staff_insert ON storage.objects FOR INSERT TO authenticated WITH CHECK (bucket_id='property-photos' AND EXISTS (SELECT 1 FROM public.properties p WHERE p.id::text=(storage.foldername(name))[1] AND public.can_edit_property(p.owner_user_id)));
CREATE POLICY property_photos_staff_select ON storage.objects FOR SELECT TO authenticated USING (bucket_id='property-photos' AND public.is_staff());