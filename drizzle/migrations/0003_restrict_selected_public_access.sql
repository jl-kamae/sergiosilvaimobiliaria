DROP POLICY IF EXISTS ai_conv_public_insert ON public.ai_conversations;
DROP POLICY IF EXISTS ai_msgs_public_insert ON public.ai_messages;
DROP POLICY IF EXISTS events_public_insert ON public.analytics_events;
REVOKE INSERT ON public.ai_conversations, public.ai_messages, public.analytics_events FROM anon;
REVOKE SELECT ON public.site_settings FROM anon;
GRANT SELECT (id, company_name, tagline, logo_url, favicon_url, colors, address, phone, whatsapp, email, opening_hours, socials) ON public.site_settings TO anon;
ALTER POLICY settings_public_select ON public.site_settings USING (id = 1);