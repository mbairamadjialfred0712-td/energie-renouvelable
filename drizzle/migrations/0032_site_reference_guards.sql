ALTER TABLE public.site_reference_dossiers ADD COLUMN retrieval_warnings jsonb NOT NULL DEFAULT '[]'::jsonb;
CREATE FUNCTION public.prepare_site_reference_weather_nullable(_owner uuid,_dossier uuid,_samples jsonb,_provenance jsonb,_metadata jsonb) RETURNS uuid LANGUAGE sql SET search_path=public AS $$ SELECT public.prepare_site_reference_weather(_owner,_dossier,_samples,_provenance,nullif(_metadata->>'elevation','')::numeric); $$;
REVOKE ALL ON FUNCTION public.prepare_site_reference_weather_nullable(uuid,uuid,jsonb,jsonb,jsonb) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.prepare_site_reference_weather_nullable(uuid,uuid,jsonb,jsonb,jsonb) TO service_role;
CREATE FUNCTION public.guard_site_provider_start() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$
BEGIN
 IF NEW.provider='nominatim' AND NEW.status='running' AND EXISTS(SELECT 1 FROM public.provider_requests WHERE provider='nominatim' AND ((status='running' AND created_at > clock_timestamp()-interval '2 minutes') OR completed_at > clock_timestamp()-interval '1.1 seconds')) THEN RAISE EXCEPTION 'Nominatim provider busy'; END IF;
 RETURN NEW;
END $$;
CREATE TRIGGER site_provider_start_guard BEFORE INSERT ON public.provider_requests FOR EACH ROW EXECUTE FUNCTION public.guard_site_provider_start();