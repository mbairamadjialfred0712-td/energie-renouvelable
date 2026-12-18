import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/integrations/supabase/types";
import type { SimulationRequest } from "@/features/engine/engine-contract";
import { selectPvWeather, PV_WEATHER_VERSION } from "@/features/engine/pv-weather";
import { parsePvgisTmy } from "@/features/site-reference/site-reference";
export async function readPvWeather(sb: SupabaseClient<Database>, id: string) {
  const { data: w, error } = await sb.from("site_weather_datasets").select("*").eq("id", id).maybeSingle();
  if (error || !w) throw new Error("Fiche météo introuvable ou inaccessible.");
  const { data: site, error: se } = await sb.from("study_sites").select("id,latitude,longitude,locality_id").eq("id", w.site_id).maybeSingle();
  if (se || !site || site.locality_id !== w.locality_id || site.latitude === null || site.longitude === null) throw new Error("Site météo inaccessible ou coordonnées absentes.");
  if (w.wind_height_m !== 10) throw new Error("Vent à 10 m requis par le contrat PV ; aucune correction de hauteur implicite.");
  const provenance = (w.provenance ?? {}) as Record<string, unknown>;
  let pvgis: { offset: number; database: string } | undefined;
  if (/PVGIS/i.test(w.source) || /PVGIS/i.test(String(provenance["method"] ?? ""))) {
    const pid = provenance["provider_request_id"];
    if (typeof pid !== "string") throw new Error("Provenance PVGIS horaire manquante.");
    const { data: raw, error: re } = await sb.from("provider_requests").select("payload").eq("id", pid).eq("owner_id", w.owner_id).eq("status", "ok").maybeSingle();
    if (re || !raw) throw new Error("Réponse d’origine PVGIS inaccessible.");
    const tmy = parsePvgisTmy(raw.payload);
    if (tmy.irradianceTimeOffset === null) throw new Error("Décalage solaire PVGIS manquant.");
    pvgis = { offset: tmy.irradianceTimeOffset, database: tmy.radiationDb };
  }
  const selected = selectPvWeather({ samples: w.samples, status: w.status, time_standard: w.time_standard, radiation_unit: w.radiation_unit, ...(pvgis ? { pvgis } : {}) });
  return { w, site, selected };
}
export async function preparePvWeather(sb: SupabaseClient<Database>, request: SimulationRequest, id: string, confirm: boolean) {
  const { w, site, selected } = await readPvWeather(sb, id);
  if (!confirm) throw new Error("Confirmez la convention horaire et les limites de la fiche météo.");
  const inputs = { ...request.input_data };
  for (const [key, value] of [["latitude", site.latitude], ["longitude", site.longitude]] as const) inputs[key] = { value, unit: "°", nature: "external", source: `Site météo ${w.site_id}` };
  // A CSV caller cannot inject a clock offset into a recorded weather run.
  delete inputs["solar_time_offset_hours"];
  if (selected.solarOffset !== null) inputs["solar_time_offset_hours"] = { value: selected.solarOffset, unit: "h", nature: "external", source: w.source.slice(0,500) };
  const assumptions = { ...request.assumptions };
  delete assumptions["solar_clock_method"];
  if (selected.solarOffset !== null) assumptions["solar_clock_method"] = { value: "pvgis_dual_clock_v1", unit: "-", nature: "assumption" };
  const prepared: SimulationRequest = { ...request, engine_version: PV_WEATHER_VERSION, input_data: inputs, assumptions, timeseries: { timestamps: selected.timestamps, utc_offset_hours: 0, timestamp_convention: "period_start", leap_day_convention: selected.leapConvention, series: Object.fromEntries(Object.entries(selected.series).map(([key,s]) => [key, { ...s, source: w.source.slice(0,500), nature: w.data_nature === "measured" ? "measured" : w.data_nature === "estimate" ? "estimate" : w.data_nature === "assumption" ? "assumption" : "external" }])) }, source_references: [...request.source_references, { label: w.source.slice(0,300), record_id: w.id, table: "site_weather_datasets", period: `${w.period_start} / ${w.period_end}` }] };
  return { request: prepared, localityId: w.locality_id, provenance: { dataset_id: w.id, site_id: w.site_id, source: w.source, status: w.status, original_provenance: w.provenance, native_radiation_unit: w.radiation_unit, warnings: selected.warnings, omitted_hours: selected.omittedHours, battery_compatible: selected.omittedHours === 0, solar_clock_method: selected.solarOffset === null ? null : "pvgis_dual_clock_v1", scientific_validation: "pending", captured_at: new Date().toISOString() } };
}
