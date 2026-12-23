import { readPosition } from "@/features/site-reference/site-position";

type Dossier = { id: string; name: string; geography: unknown; created_at: string; site_id?: string | null; weather_dataset_id: string | null; pvgis_request_id: string | null; nasa_request_id: string | null };
type Weather = { mine?: boolean; id: string; name: string; source: string | null; status: string; created_at: string; site_id?: string; locality_id?: string; siteName?: string | null; period_start?: string; period_end?: string; hours?: number | null; method?: string | null; retrievedAt?: string | null };
type Simulation = { mine?: boolean; id: string; name: string; status: string; engine_version: string | null; updated_at: string; created_at?: string; project_id?: string | null };
type Project = { mine?: boolean; id: string; name: string; created_at: string; updated_at: string; status: string; locality_id: string | null; localities?: { name?: string | null; latitude: number | null; longitude: number | null } | null };
type Report = { id: string; title: string; project_id: string | null; generated_at: string | null; generated_file_path: string | null };
type Request = { id: string; provider: string; status: string; retrieved_at: string };
const record = (v: unknown): Record<string, unknown> => v && typeof v === "object" && !Array.isArray(v) ? v as Record<string, unknown> : {};
const text = (v: unknown) => typeof v === "string" ? v : null;
const stamp = (v: string) => Number.isFinite(Date.parse(v)) ? Date.parse(v) : 0;
const recent = <T,>(rows: T[], date: (r: T) => string, limit = 5) => [...rows].sort((a, b) => stamp(date(b)) - stamp(date(a))).slice(0, limit);

/** Inventory and recorded milestones only: geography/weather never imply simulation readiness. */
export function summarizeStudyPipeline(dossiers: Dossier[], weather: Weather[], simulations: Simulation[], projects: Project[] = [], reports: Report[] = [], requests: Request[] = []) {
  const toConfirm = dossiers.flatMap((d) => {
    const pos = readPosition(d.geography);
    if (pos?.confirmed) return [];
    return [{ id: d.id, name: d.name, reason: pos ? "Emplacement non confirmé" : "Méthode de position non documentée" }];
  });
  const count = <T,>(rows: T[], key: (r: T) => string) => rows.reduce<Record<string, number>>((acc, r) => { const k = key(r); acc[k] = (acc[k] ?? 0) + 1; return acc; }, {});
  const generated = reports.filter((r) => r.generated_at && r.generated_file_path);
  const activity = [
    ...dossiers.map((r) => ({ id: r.id, name: r.name, kind: "site" as const, label: "Dossier créé", at: r.created_at })),
    ...weather.map((r) => ({ id: r.id, name: r.name, kind: "weather" as const, label: "Fiche météo créée", at: r.created_at })),
    ...projects.map((r) => ({ id: r.id, name: r.name, kind: "project" as const, label: "Projet créé", at: r.created_at })),
    ...simulations.map((r) => ({ id: r.id, name: r.name, kind: "simulation" as const, label: `Simulation · ${({ draft: "brouillon", queued: "en attente", running: "en cours", completed: "terminée", failed: "échouée" } as Record<string, string>)[r.status] ?? r.status}`, at: r.updated_at })),
    ...generated.map((r) => ({ id: r.id, name: r.title, kind: "report" as const, label: "Rapport généré", at: r.generated_at ?? "" })),
    ...requests.filter((r) => r.status === "ok").map((r) => ({ id: r.id, name: ({ nominatim: "OpenStreetMap / Nominatim", pvgis: "PVGIS", nasa: "NASA POWER" } as Record<string, string>)[r.provider] ?? r.provider, kind: "request" as const, label: r.provider === "nominatim" ? "Recherche fournisseur enregistrée" : "Récupération fournisseur enregistrée", at: r.retrieved_at })),
  ].filter((r) => stamp(r.at) > 0);
  return {
    dossiers: dossiers.length,
    dossiersWithPvgis: dossiers.filter((d) => d.pvgis_request_id).length,
    dossiersWithNasa: dossiers.filter((d) => d.nasa_request_id).length,
    dossiersWithWeather: dossiers.filter((d) => d.weather_dataset_id).length,
    recentDossiers: recent(dossiers, (r) => r.created_at).map((d) => {
      const g = record(d.geography); const position = readPosition(d.geography);
      const latitude = position?.latitude ?? (typeof g["latitude"] === "number" ? g["latitude"] : null);
      const longitude = position?.longitude ?? (typeof g["longitude"] === "number" ? g["longitude"] : null);
      const sheets = weather.filter((w) => w.id === d.weather_dataset_id || (d.site_id && w.site_id === d.site_id));
      return { id: d.id, name: d.name, created_at: d.created_at, locality: text(g["name"]), country: text(g["country"]), latitude, longitude, acquisition: position?.acquisition ?? null, confirmed: position?.confirmed ?? false, weatherCount: sheets.length,
        lastActivity: [...sheets.map((w) => w.created_at), d.created_at].sort((a,b) => stamp(b) - stamp(a))[0] ?? d.created_at };
    }),
    toConfirm,
    weather: weather.length,
    pendingWeather: weather.filter((w) => ["unverified", "in_review"].includes(w.status)).length,
    weatherByStatus: count(weather, (w) => w.status),
    recentWeather: recent(weather, (w) => w.created_at),
    simulationsByStatus: count(simulations, (s) => s.status),
    executedSimulations: simulations.filter((s) => s.status === "completed" || s.status === "failed").length,
    recentSimulations: recent(simulations, (s) => s.updated_at).map(({ id, name, status, updated_at }) => ({ id, name, status, updated_at })),
    recentProjects: recent(projects, (p) => p.updated_at).map((p) => {
      const linked = simulations.filter((s) => s.project_id === p.id);
      return { id: p.id, name: p.name, status: p.status, created_at: p.created_at, mine: p.mine !== false, locality: p.localities?.name ?? null,
        geography: p.localities?.latitude != null && p.localities.longitude != null,
        weather: p.locality_id ? weather.filter((w) => w.locality_id === p.locality_id).length : null,
        prepared: linked.filter((s) => ["draft", "queued", "running"].includes(s.status)).length,
        completed: linked.filter((s) => s.status === "completed").length,
        failed: linked.filter((s) => s.status === "failed").length,
        reports: generated.filter((r) => r.project_id === p.id).length };
    }),
    /** Part appartenant au compte connecté ; diffère des totaux seulement pour un administrateur. */
    own: { projects: projects.filter((p) => p.mine !== false).length, weather: weather.filter((w) => w.mine !== false).length, executedSimulations: simulations.filter((s) => s.mine !== false && (s.status === "completed" || s.status === "failed")).length },
    activity: recent(activity, (r) => r.at, 8),
    lastActivity: recent(activity, (r) => r.at, 1)[0]?.at ?? null,
    dossierProgress: { created: dossiers.length, withWeather: dossiers.filter((d) => d.weather_dataset_id || (d.site_id && weather.some((w) => w.site_id === d.site_id))).length },
    weatherBySource: count(weather, (w) => /pvgis/i.test(w.source ?? "") ? "PVGIS" : /nasa/i.test(w.source ?? "") ? "NASA POWER" : "Autre / import"),
  };
}
