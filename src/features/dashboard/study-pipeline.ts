import { readPosition } from "@/features/site-reference/site-position";

type Dossier = { id: string; name: string; geography: unknown; created_at: string; weather_dataset_id: string | null; pvgis_request_id: string | null; nasa_request_id: string | null };
type Weather = { id: string; name: string; source: string | null; status: string; created_at: string };
type Simulation = { id: string; name: string; status: string; engine_version: string | null; updated_at: string };

/** Comptages factuels : une position sans méthode documentée n’est jamais considérée comme confirmée. */
export function summarizeStudyPipeline(dossiers: Dossier[], weather: Weather[], simulations: Simulation[]) {
  const toConfirm = dossiers.flatMap((d) => {
    const pos = readPosition(d.geography);
    if (pos?.confirmed) return [];
    return [{ id: d.id, name: d.name, reason: pos ? "Emplacement non confirmé" : "Méthode de position non documentée" }];
  });
  const count = <T,>(rows: T[], key: (r: T) => string) => rows.reduce<Record<string, number>>((acc, r) => { const k = key(r); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
  return {
    dossiers: dossiers.length,
    dossiersWithPvgis: dossiers.filter((d) => d.pvgis_request_id).length,
    dossiersWithNasa: dossiers.filter((d) => d.nasa_request_id).length,
    dossiersWithWeather: dossiers.filter((d) => d.weather_dataset_id).length,
    recentDossiers: dossiers.slice(0, 5).map(({ id, name, created_at }) => ({ id, name, created_at })),
    toConfirm,
    weather: weather.length,
    weatherByStatus: count(weather, (w) => w.status),
    recentWeather: weather.slice(0, 5),
    simulationsByStatus: count(simulations, (s) => s.status),
    recentSimulations: simulations.slice(0, 5).map(({ id, name, status, updated_at }) => ({ id, name, status, updated_at })),
  };
}
