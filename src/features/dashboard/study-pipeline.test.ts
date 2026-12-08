import { describe, expect, it } from "vitest";
import { summarizeStudyPipeline } from "./study-pipeline";

const base = { created_at: "2026-12-01T00:00:00Z", weather_dataset_id: null, pvgis_request_id: null, nasa_request_id: null };
describe("summarizeStudyPipeline", () => {
  it("lists undocumented and unconfirmed positions as to confirm", () => {
    const r = summarizeStudyPipeline([{ ...base, id: "a", name: "Ancien", geography: { name: "x" } }], [], []);
    expect(r.toConfirm).toEqual([{ id: "a", name: "Ancien", reason: "Méthode de position non documentée" }]);
  });
  it("counts weather sheets and simulations by status without merging", () => {
    const r = summarizeStudyPipeline([], [{ id: "w", name: "W", source: "PVGIS", status: "unverified", created_at: "" }], [{ id: "s", name: "S", status: "failed", engine_version: null, updated_at: "" }, { id: "t", name: "T", status: "completed", engine_version: null, updated_at: "" }]);
    expect(r.weatherByStatus).toEqual({ unverified: 1 });
    expect(r.simulationsByStatus).toEqual({ failed: 1, completed: 1 });
  });
});
