import { weatherSampleSchema, weatherIssues, type WeatherSample } from "@/features/weather/weather-model";
import { PV_SERIES } from "./pv-csv";
export const PV_WEATHER_VERSION = "1.1.0";
export const PVGIS_CLOCK_WARNING = "méthode horaire non validée";
export function selectPvWeather(input: { samples: unknown; status: string; time_standard: string; radiation_unit: string; pvgis?: { offset: number; database: string } }) {
  if (input.status !== "validated") throw new Error("Validez la fiche météo avant de lancer la simulation PV.");
  if (input.time_standard !== "UTC") throw new Error("Fiche météo UTC requise.");
  if (!["W/m²", "Wh/m²"].includes(input.radiation_unit)) throw new Error("Unité de rayonnement non prise en charge.");
  if (!Array.isArray(input.samples)) throw new Error("Série météo absente.");
  const rows = input.samples.map(r => weatherSampleSchema.parse(r));
  const issues = weatherIssues(rows);
  if (issues.errors.length || issues.missing || issues.gaps) throw new Error("Série météo incomplète ou désordonnée : aucun comblement autorisé.");
  const first = rows[0]; const last = rows.at(-1); const year = first?.timestamp.slice(0, 4);
  if (!year || first?.timestamp !== `${year}-01-01T00:00:00Z` || last?.timestamp !== `${year}-12-31T23:00:00Z` || rows.some(r => !r.timestamp.startsWith(year))) throw new Error("Une année civile complète est requise pour PVWatts.");
  const hasLeap = rows.some(r => r.timestamp.slice(5, 10) === "02-29");
  if (input.pvgis && (hasLeap || !Number.isFinite(input.pvgis.offset) || input.pvgis.offset < 0 || input.pvgis.offset >= 1 || !["PVGIS-SARAH3", "PVGIS-ERA5"].includes(input.pvgis.database) || (input.pvgis.database === "PVGIS-ERA5" && input.pvgis.offset !== .5))) throw new Error("Métadonnées horaires PVGIS absentes ou hors méthode prise en charge.");
  const selected: WeatherSample[] = rows.filter(r => r.timestamp.slice(5, 10) !== "02-29");
  if (selected.length !== 8760 || rows.length !== (hasLeap ? 8784 : 8760)) throw new Error("8 760 heures hors 29 février sont requises.");
  return { timestamps: selected.map(r => r.timestamp.slice(0, 19)), series: Object.fromEntries(PV_SERIES.filter(s => s.required).map(s => [s.key, { values: selected.map(r => r[s.key as keyof WeatherSample] as number), unit: s.unit, nature: "external" as const }])), omittedHours: rows.length - selected.length, leapConvention: hasLeap ? "omit_feb29" as const : null, solarOffset: input.pvgis?.offset ?? null, warnings: [...(input.pvgis ? [PVGIS_CLOCK_WARNING] : []), ...(hasLeap ? ["29 février exclu du calcul (24 heures) ; fiche d’origine intacte. Résultat non utilisable par la batterie."] : []), ...(input.radiation_unit === "Wh/m²" ? ["Rayonnements Wh/m² par intervalle de 1 h interprétés en irradiance moyenne W/m² (division par 1 h)."] : [])] };
}
export function assertBatteryCalendar(request: { timeseries?: { leap_day_convention?: string | null } | null }) {
  if (request.timeseries?.leap_day_convention === "omit_feb29") throw new Error("Ce résultat PV exclut le 29 février et ne peut pas alimenter la batterie.");
}
