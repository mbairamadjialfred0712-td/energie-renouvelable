import { z } from "zod";
import { positionSchema } from "@/features/site-reference/site-position";

export const geographicPointSchema = z.object({ latitude: z.number().finite().min(-90).max(90), longitude: z.number().finite().min(-180).max(180) }).strict();
export type GeographicPoint = z.infer<typeof geographicPointSchema>;
export const geographicObject = (value: unknown): Record<string, unknown> => value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : {};
export function validPoint(value: unknown): GeographicPoint | null { const p = geographicPointSchema.safeParse(value); return p.success ? p.data : null; }
export const samePoint = (a: GeographicPoint, b: GeographicPoint) => a.latitude === b.latitude && a.longitude === b.longitude;
/** Existing transport rounding, never a metric tolerance or a certified precision. */
export function requestPoint(site: GeographicPoint): GeographicPoint { const p = geographicPointSchema.parse(site); return { latitude: Number(p.latitude.toFixed(4)), longitude: Number(p.longitude.toFixed(4)) }; }
export function providerPoint(provider: "pvgis" | "nasa", raw: unknown): GeographicPoint {
  const p = geographicObject(raw);
  if (provider === "pvgis") {
    const location = geographicObject(geographicObject(p["inputs"])["location"]);
    return geographicPointSchema.parse({ latitude: location["latitude"], longitude: location["longitude"] });
  }
  const geometry = geographicObject(p["geometry"]); const coordinates = geometry["coordinates"];
  if (geometry["type"] !== "Point" || !Array.isArray(coordinates) || coordinates.length < 2) throw new Error("Géométrie NASA Point absente ou invalide.");
  // GeoJSON: longitude before latitude. Never swap to make a response pass.
  return geographicPointSchema.parse({ latitude: coordinates[1], longitude: coordinates[0] });
}
export function pointFromProviderParams(provider: "pvgis" | "nasa", params: unknown): GeographicPoint {
  const p = geographicObject(params); const numeric = (v: unknown) => typeof v === "number" ? v : typeof v === "string" && v.trim() ? Number(v) : null;
  return geographicPointSchema.parse({ latitude: numeric(p[provider === "pvgis" ? "lat" : "latitude"]), longitude: numeric(p[provider === "pvgis" ? "lon" : "longitude"]) });
}
export function acquisitionPointFromParams(params: unknown): GeographicPoint {
  const p = geographicObject(params); return geographicPointSchema.parse({ latitude: p["site_latitude"], longitude: p["site_longitude"] });
}
export function providerSpatialCheck(provider: "pvgis" | "nasa", requested: GeographicPoint, returned: GeographicPoint) {
  geographicPointSchema.parse(requested); geographicPointSchema.parse(returned);
  const identical = samePoint(requested, returned);
  return { provider, rule: `${provider}_exact_requested_point_v1`, status: identical ? "identical" as const : "non_validated" as const,
    latitudeDelta: returned.latitude - requested.latitude, longitudeDelta: returned.longitude - requested.longitude,
    warning: identical ? null : provider === "nasa" ? "Point NASA différent du point demandé : grille ou arrondi possible, écart NON VALIDÉ. Aucune tolérance spatiale approuvée." : "Point PVGIS différent du point demandé : écart NON VALIDÉ. Nouvelle acquisition nécessaire." };
}
export const weatherGeographySchema = z.object({
  version: z.literal(1), crs: z.literal("EPSG:4326"), kind: z.enum(["provider", "file"]), siteId: z.string().min(1).nullable(), dossierId: z.string().min(1).nullable(),
  siteAtAcquisition: geographicPointSchema, requestedPoint: geographicPointSchema.nullable(), returnedPoint: geographicPointSchema.nullable(),
  provider: z.enum(["pvgis", "nasa"]).nullable(), providerRequestId: z.string().min(1).nullable(), adapterVersion: z.string().min(1).nullable(),
  spatialCheck: z.object({ provider: z.enum(["pvgis", "nasa"]), rule: z.string(), status: z.enum(["identical", "non_validated"]), latitudeDelta: z.number().finite(), longitudeDelta: z.number().finite(), warning: z.string().nullable() }).nullable(),
  positionSource: z.string().min(1), capturedAt: z.string().datetime({ offset: true }), retrievedAt: z.string().datetime({ offset: true }).nullable(),
  positionEvidence: positionSchema.nullable().optional(),
}).strict();
export type WeatherGeography = z.infer<typeof weatherGeographySchema>;
export function providerGeography(input: { provider: "pvgis" | "nasa"; site: GeographicPoint; siteId: string | null; dossierId?: string | null; requested: GeographicPoint; raw: unknown; providerRequestId: string; adapterVersion: string; positionSource: string; retrievedAt: string; positionEvidence?: unknown }): WeatherGeography {
  return weatherGeographySchema.parse({ version: 1, crs: "EPSG:4326", kind: "provider", siteId: input.siteId, dossierId: input.dossierId ?? null,
    siteAtAcquisition: input.site, requestedPoint: input.requested, returnedPoint: providerPoint(input.provider, input.raw), provider: input.provider,
    providerRequestId: input.providerRequestId, adapterVersion: input.adapterVersion, spatialCheck: providerSpatialCheck(input.provider, input.requested, providerPoint(input.provider, input.raw)), positionSource: input.positionSource,
    capturedAt: input.retrievedAt, retrievedAt: input.retrievedAt, ...(input.positionEvidence ? { positionEvidence: input.positionEvidence } : {}) });
}
export function readWeatherGeography(provenance: unknown): WeatherGeography | null {
  const p = weatherGeographySchema.safeParse(geographicObject(provenance)["geographic_snapshot"]); return p.success ? p.data : null;
}
export function geographyDecision(snapshot: WeatherGeography | null, currentSite: unknown, siteId?: string) {
  const current = validPoint(currentSite);
  if (!current) return { allowed: false, code: "site_invalid", warnings: ["Position du site absente ou invalide : calcul bloqué."] };
  if (!snapshot) return { allowed: false, code: "legacy_missing", warnings: ["Ancienne météo sans snapshot géographique exploitable : nouvelle acquisition nécessaire, fiche historique conservée."] };
  if ((siteId && snapshot.siteId !== siteId && !(snapshot.siteId === null && snapshot.dossierId)) || !samePoint(snapshot.siteAtAcquisition, current)) return { allowed: false, code: "site_changed", warnings: ["Le site a changé depuis l’acquisition météo : calcul bloqué. Créez une nouvelle acquisition sans modifier l’ancienne fiche."] };
  if (snapshot.kind === "file" || !snapshot.requestedPoint || !snapshot.returnedPoint || !snapshot.provider || !snapshot.providerRequestId || !snapshot.retrievedAt) return { allowed: false, code: "source_unverified", warnings: ["Position de la source météo NON VALIDÉE : le site associé ne prouve pas la position du fichier. Nouvelle acquisition documentée nécessaire."] };
  if (!samePoint(requestPoint(snapshot.siteAtAcquisition), snapshot.requestedPoint)) return { allowed: false, code: "request_changed", warnings: ["Point demandé incompatible avec la position d’acquisition : calcul bloqué."] };
  const check = providerSpatialCheck(snapshot.provider, snapshot.requestedPoint, snapshot.returnedPoint);
  if (check.status !== "identical") return { allowed: false, code: "provider_mismatch", warnings: [check.warning!] };
  return { allowed: true, code: "coherent", warnings: ["Cohérence numérique des positions vérifiée ; aucune validation terrain ni précision métrique certifiée."] };
}
export function assertWeatherGeography(snapshot: WeatherGeography | null, currentSite: unknown, siteId?: string) { const d = geographyDecision(snapshot, currentSite, siteId); if (!d.allowed) throw new Error(d.warnings.join(" ")); return d; }
