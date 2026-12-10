import { describe, expect, it } from "vitest";
import { summarizeStudyPipeline } from "./study-pipeline";

const base = { created_at: "2026-12-01T00:00:00Z", weather_dataset_id: null, pvgis_request_id: null, nasa_request_id: null };
describe("summarizeStudyPipeline", () => {
  it("lists undocumented and unconfirmed positions as to confirm", () => {
    const r = summarizeStudyPipeline([{ ...base, id: "a", name: "Ancien", geography: { name: "x" } }], [], []);
    expect(r.toConfirm).toEqual([{ id: "a", name: "Ancien", reason: "Méthode de position non documentée" }]);
  });
  it("separates confirmed from unconfirmed documented positions", () => {
    const selectedBy = "ae0ae005-7ebb-4f06-a0a9-1613af62bd1d";
    const selectedAt = "2026-12-01T00:00:00Z";
    const position = { version: 1, crs: "EPSG:4326", latitude: 6, longitude: 1, acquisition: "manual", source: "Saisie", accuracyM: null, accuracyBasis: "unknown", deviceTimestamp: null, selectedAt, selectedBy, note: "Point renseigné" };
    const r = summarizeStudyPipeline([
      { ...base, id: "confirmed", name: "Confirmé", geography: { position: { ...position, confirmed: true, confirmedAt: selectedAt, confirmedBy: selectedBy } } },
      { ...base, id: "pending", name: "À confirmer", geography: { position: { ...position, confirmed: false, confirmedAt: null, confirmedBy: null } } },
    ], [], []);
    expect(r.toConfirm.map((d) => d.id)).toEqual(["pending"]);
    expect(r.dossiers).toBe(2);
  });
  it("counts weather sheets and simulations by status without merging", () => {
    const r = summarizeStudyPipeline([], [{ id: "w", name: "W", source: "PVGIS", status: "unverified", created_at: "" }], [{ id: "s", name: "S", status: "failed", engine_version: null, updated_at: "" }, { id: "t", name: "T", status: "completed", engine_version: null, updated_at: "" }]);
    expect(r.weatherByStatus).toEqual({ unverified: 1 });
    expect(r.simulationsByStatus).toEqual({ failed: 1, completed: 1 });
  });
  it("tracks project milestones without counting weather as simulations or forms as reports", () => {
    const r = summarizeStudyPipeline([], [{ id: "w", name: "W", source: "PVGIS", status: "unverified", created_at: "2026-12-02T00:00:00Z", locality_id: "l" }],
      [{ id: "s", name: "S", status: "completed", engine_version: null, updated_at: "2026-12-03T00:00:00Z", project_id: "p" }],
      [{ id: "p", name: "P", status: "draft", locality_id: "l", created_at: "2026-12-01T00:00:00Z", updated_at: "2026-12-01T00:00:00Z", localities: { latitude: 6, longitude: 1 } }],
      [{ id: "r", title: "Brouillon", project_id: "p", generated_at: null, generated_file_path: null }]);
    expect(r.executedSimulations).toBe(1);
    expect(r.pendingWeather).toBe(1);
    expect(r.recentProjects[0]).toMatchObject({ geography: true, weather: 1, completed: 1, reports: 0 });
    expect(r.activity.map((a) => a.kind)).toEqual(["simulation", "weather", "project"]);
  });
});
