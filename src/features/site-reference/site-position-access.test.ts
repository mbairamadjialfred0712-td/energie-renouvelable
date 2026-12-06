import { describe, expect, it, vi } from "vitest";
import { readDossier, referenceWeather, type UserDb } from "@/lib/site-reference.server";
import { buildPosition } from "./site-position";
import type { PlaceResult } from "./site-reference";

const ownerA = "11111111-1111-4111-8111-111111111111";
const ownerB = "22222222-2222-4222-8222-222222222222";
const rootId = "33333333-3333-4333-8333-333333333333";
const place: PlaceResult = { key: "fixture", name: "Fixture synthétique", latitude: 6, longitude: 1, precision: "locality_center", source: "Test uniquement", country: null, region: null, localityId: null, homonym: false };
const position = buildPosition(place, { latitude: 6, longitude: 1, coordinatesConfirmed: false, correctionNote: "Fixture synthétique", positionEvidence: { acquisition: "place_reference", accuracyM: null, deviceTimestamp: null } }, ownerA, "2026-12-06T00:00:00.000Z");
const dossier = { id: rootId, owner_id: ownerA, name: "Fixture", geography: { ...place, originalLatitude: 6, originalLongitude: 1, position, revision: 1 }, pvgis_request_id: null, nasa_request_id: null, weather_dataset_id: null, site_id: null, created_at: "2026-12-06T00:00:00Z" };

/** Unit fake records query predicates; it does not claim to validate database RLS. */
function fakeDb(row: typeof dossier | null) {
  const queries: { table: string; equals: [string, unknown][] }[] = [];
  const from = vi.fn((table: string) => {
    const query = { table, equals: [] as [string, unknown][] }; queries.push(query);
    const chain = {
      select: vi.fn(() => chain), eq: vi.fn((field: string, value: unknown) => { query.equals.push([field, value]); return chain; }),
      contains: vi.fn(() => chain), order: vi.fn(() => chain), limit: vi.fn(async () => ({ data: [], error: null })),
      maybeSingle: vi.fn(async () => ({ data: row, error: null })),
    };
    return chain;
  });
  return { db: { from } as unknown as UserDb, queries, from };
}
describe("PROMPT 27 — garde d’accès propriétaire", () => {
  it("refuse un dossier inaccessible avant de lire ses sources ou versions", async () => {
    const { db, from, queries } = fakeDb(null);
    await expect(readDossier(db, ownerB, rootId)).rejects.toThrow("absent ou inaccessible");
    expect(from).toHaveBeenCalledTimes(1);
    expect(queries[0]?.equals).toEqual([["id", rootId], ["owner_id", ownerB]]);
  });
  it("scope dossier initial et historique au propriétaire courant", async () => {
    const { db, queries } = fakeDb(dossier);
    const result = await readDossier(db, ownerA, rootId);
    expect(result.position?.confirmed).toBe(false);
    expect(result.history).toHaveLength(1);
    expect(queries).toHaveLength(3);
    for (const q of queries) expect(q.equals).toContainEqual(["owner_id", ownerA]);
  });
  it("refuse un parent inaccessible pour la préparation météo", async () => {
    const { db, from } = fakeDb(null);
    await expect(referenceWeather(db, ownerB, rootId)).rejects.toThrow("inaccessible");
    expect(from).toHaveBeenCalledTimes(1);
  });
  it("refuse la météo d’une position non confirmée avant la lecture du fournisseur", async () => {
    const { db, from } = fakeDb({ ...dossier, pvgis_request_id: "source-test" } as unknown as typeof dossier);
    await expect(referenceWeather(db, ownerA, rootId)).rejects.toThrow("Confirmez l’emplacement");
    expect(from).toHaveBeenCalledTimes(1);
  });
});