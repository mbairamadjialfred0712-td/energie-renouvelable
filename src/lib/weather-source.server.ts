import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import { acquisitionPointFromParams, assertWeatherGeography, geographicObject, geographicPointSchema, pointFromProviderParams, providerGeography } from "@/features/weather/weather-geography";
import { parseNasaWeather } from "@/features/weather/weather-model";

/** Caller-RLS reads reconstruct provider evidence, never trust editable preview JSON. */
export async function weatherAcquisition(sb: SupabaseClient<Database>, ownerId: string, siteId: string, provenance: unknown) {
  const result = await sb.from("study_sites").select("id,locality_id,latitude,longitude,data_source").eq("id", siteId).maybeSingle();
  const site = result.data;
  if (result.error || !site?.locality_id) throw new Error("Site absent ou sans localité.");
  const point = geographicPointSchema.parse({ latitude: site.latitude, longitude: site.longitude });
  const input = geographicObject(provenance); const requestId = input["provider_request_id"];
  if (input["method"] === "file") {
    return { site, samples: null, provenance: { method: "file", ...(typeof input["file_name"] === "string" ? { file_name: input["file_name"] } : {}),
      geographic_snapshot: { version: 1, crs: "EPSG:4326", kind: "file", siteId, dossierId: null, siteAtAcquisition: point,
        requestedPoint: null, returnedPoint: null, provider: null, providerRequestId: null, adapterVersion: null, spatialCheck: null, positionSource: site.data_source ?? "Site associé au fichier — source de position non documentée",
        capturedAt: new Date().toISOString(), retrievedAt: null }, geographic_warnings: ["Position de la source du fichier non vérifiée ; le rattachement au site n’est pas une preuve géographique."] } };
  }
  if (typeof requestId !== "string") throw new Error("Référence d’acquisition NASA manquante ; récupérez une nouvelle météo.");
  const r = await sb.from("provider_requests").select("id,provider,params,payload,adapter_version,retrieved_at,request_url,status").eq("id", requestId).eq("owner_id", ownerId).eq("status", "ok").maybeSingle();
  if (r.error || !r.data || r.data.provider !== "nasa" || !r.data.retrieved_at) throw new Error("Acquisition NASA inaccessible ou non exploitable.");
  const raw = r.data;
  const acquisitionParams = geographicObject(raw.params);
  const snapshot = providerGeography({ provider: "nasa", site: acquisitionPointFromParams(raw.params), siteId, requested: pointFromProviderParams("nasa", raw.params), raw: raw.payload,
    providerRequestId: raw.id, adapterVersion: raw.adapter_version, positionSource: typeof acquisitionParams["position_source"] === "string" ? acquisitionParams["position_source"] : "Position de la requête NASA — source effective non documentée", retrievedAt: raw.retrieved_at! });
  // A changed site is blocked even if it stays within the provider's transport rounding.
  if (snapshot.siteAtAcquisition.latitude !== point.latitude || snapshot.siteAtAcquisition.longitude !== point.longitude) assertWeatherGeography(snapshot, point, siteId);
  const params = geographicObject(raw.params); const start = params["start"], end = params["end"];
  if (typeof start !== "string" || typeof end !== "string") throw new Error("Période NASA manquante.");
  const iso = (v: string) => `${v.slice(0,4)}-${v.slice(4,6)}-${v.slice(6,8)}`;
  return { site, samples: parseNasaWeather(raw.payload, iso(start), iso(end)), provenance: { method: "NASA POWER hourly UTC", provider_request_id: raw.id,
    request_url: raw.request_url, retrieved_at: raw.retrieved_at, geographic_snapshot: snapshot,
    limitations: "Données de grille non mesurées sur le site. Rayonnements natifs Wh/m² par heure. Aucun comblement." } };
}

export function assertProviderWeatherMetadata(input: { radiation_unit: string; wind_height_m: number; data_nature: string }) {
  if (input.radiation_unit !== "Wh/m²" || input.wind_height_m !== 10 || input.data_nature !== "api") throw new Error("Métadonnées NASA incohérentes : Wh/m² par heure, vent à 10 m et données API requis. Aucune conversion silencieuse.");
}
