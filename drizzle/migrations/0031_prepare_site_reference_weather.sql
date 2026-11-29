CREATE FUNCTION public.prepare_site_reference_weather(_owner uuid,_dossier uuid,_samples jsonb,_provenance jsonb,_elevation numeric) RETURNS uuid LANGUAGE plpgsql SET search_path=public AS $$
DECLARE d public.site_reference_dossiers; locality uuid; site uuid; weather uuid; geo jsonb;
BEGIN
 IF _owner IS NULL OR NOT EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_owner AND role IN ('admin','engineer')) THEN RAISE EXCEPTION 'Engineer required'; END IF;
 SELECT * INTO d FROM public.site_reference_dossiers WHERE id=_dossier AND owner_id=_owner FOR UPDATE;
 IF NOT FOUND THEN RAISE EXCEPTION 'Dossier inaccessible'; END IF;
 IF d.weather_dataset_id IS NOT NULL THEN RETURN d.weather_dataset_id; END IF;
 IF d.pvgis_request_id IS NULL OR NOT EXISTS(SELECT 1 FROM public.provider_requests WHERE id=d.pvgis_request_id AND owner_id=_owner AND provider='pvgis' AND status='ok') THEN RAISE EXCEPTION 'PVGIS source required'; END IF;
 IF jsonb_array_length(_samples)<>8760 OR _samples->0->>'timestamp'<>'2023-01-01T00:00:00Z' OR _samples->8759->>'timestamp'<>'2023-12-31T23:00:00Z' THEN RAISE EXCEPTION 'Reference calendar invalid'; END IF;
 geo:=d.geography;
 IF geo->>'positionConfirmed'<>'true' THEN RAISE EXCEPTION 'Position confirmation required'; END IF;
 locality:=nullif(geo->>'localityId','')::uuid;
 IF locality IS NOT NULL AND NOT EXISTS(SELECT 1 FROM public.localities l WHERE l.id=locality AND (l.owner_id=_owner OR l.is_reference OR EXISTS(SELECT 1 FROM public.user_roles WHERE user_id=_owner AND role='admin'))) THEN RAISE EXCEPTION 'Locality inaccessible'; END IF;
 IF locality IS NULL THEN
  SELECT id INTO locality FROM public.localities WHERE owner_id=_owner AND code='reference:'||(geo->>'key') LIMIT 1;
  IF locality IS NULL THEN
   INSERT INTO public.localities(owner_id,name,code,latitude,longitude,data_source,data_quality,status,description) VALUES(_owner,geo->>'name','reference:'||(geo->>'key'),(geo->>'originalLatitude')::numeric,(geo->>'originalLongitude')::numeric,geo->>'source','Centre géographique approximatif — non relevé GPS','draft','Pays/région du géocodage conservés dans le dossier ; rattachement administratif à vérifier.') RETURNING id INTO locality;
  END IF;
 END IF;
 INSERT INTO public.study_sites(owner_id,locality_id,name,latitude,longitude,altitude_m,data_source,data_quality,status,notes) VALUES(_owner,locality,d.name,(geo->>'latitude')::numeric,(geo->>'longitude')::numeric,_elevation,geo->>'source','Position confirmée par l’utilisateur, précision non mesurée','draft',geo->>'correctionNote') RETURNING id INTO site;
 INSERT INTO public.site_weather_datasets(owner_id,site_id,locality_id,name,source,reference,data_nature,radiation_unit,wind_height_m,time_standard,period_start,period_end,samples,provenance,status,notes) VALUES(_owner,site,locality,'PVGIS TMY — '||d.name,'PVGIS JRC — satellite et réanalyse (modélisé)',coalesce(_provenance->>'request_url',''),'api','W/m²',10,'UTC','2023-01-01T00:00:00Z','2023-12-31T23:00:00Z',_samples,_provenance,'unverified','Année type : 2023 est un libellé conventionnel, pas une année historique. Raccordement au PV bloqué jusqu’à validation de la convention temporelle PVGIS/PVWatts.') RETURNING id INTO weather;
 UPDATE public.site_reference_dossiers SET site_id=site,weather_dataset_id=weather WHERE id=d.id AND owner_id=_owner;
 RETURN weather;
END $$;
REVOKE ALL ON FUNCTION public.prepare_site_reference_weather(uuid,uuid,jsonb,jsonb,numeric) FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.prepare_site_reference_weather(uuid,uuid,jsonb,jsonb,numeric) TO service_role;