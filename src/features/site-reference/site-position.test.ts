import { describe, expect, it } from "vitest";
import { dossierInput, pointSchema } from "./contracts";
import { buildPosition, futureStudyGeography, positionEvidenceSchema, readPosition } from "./site-position";
import { draftPoint, referenceDraft } from "./position-editor";
import type { PlaceResult } from "./site-reference";

const owner = "11111111-1111-4111-8111-111111111111";
const now = "2026-12-05T08:00:00.000Z";
// Synthetic rule fixture, never saved or presented as real site coordinates.
const place: PlaceResult = { key: "locality:test", name: "Fixture synthétique", latitude: 6, longitude: 1, precision: "locality_center", source: "Fixture de test", country: null, region: null, localityId: null, homonym: false };
const input = { latitude: 6, longitude: 1, coordinatesConfirmed: false, correctionNote: "Fixture de test uniquement", positionEvidence: { acquisition: "place_reference" as const, accuracyM: null, deviceTimestamp: null } };

describe("PROMPT 27 — coordonnées et preuves", () => {
  it.each([{ latitude: null, longitude: 1 }, { latitude: 6 }, { latitude: NaN, longitude: 1 }, { latitude: 6, longitude: Infinity }])("refuse les coordonnées manquantes ou invalides %j", (point) => { expect(pointSchema.safeParse(point).success).toBe(false); });
  it.each([{ latitude: 90.01, longitude: 1 }, { latitude: -90.01, longitude: 1 }, { latitude: 6, longitude: 180.01 }, { latitude: 6, longitude: -180.01 }])("refuse les coordonnées hors limites %j", (point) => { expect(pointSchema.safeParse(point).success).toBe(false); });
  it("accepte les limites WGS84 et zéro sans les remplacer", () => { expect(pointSchema.parse({ latitude: -90, longitude: 180 })).toEqual({ latitude: -90, longitude: 180 }); expect(pointSchema.parse({ latitude: 0, longitude: 0 })).toEqual({ latitude: 0, longitude: 0 }); });
  it("ne convertit pas un champ vide en zéro", () => { expect(draftPoint({ ...referenceDraft(6, 1), latitude: "" })).toBeNull(); });
  it("accepte une virgule décimale saisie explicitement", () => { expect(draftPoint({ ...referenceDraft(6, 1), latitude: "6,123" })).toEqual({ latitude: 6.123, longitude: 1 }); });
  it("un centre confirmé reste une référence approximative, sans précision inventée", () => { const p = buildPosition(place, { ...input, coordinatesConfirmed: true }, owner, now); expect(p.acquisition).toBe("place_reference"); expect(p.accuracyM).toBeNull(); expect(p.confirmed).toBe(true); expect(p.confirmedAt).toBe(now); expect(p.confirmedBy).toBe(owner); expect(futureStudyGeography({ position: p }).warnings).toHaveLength(2); });
  it("la sélection sur carte est distincte de la confirmation", () => { const p = buildPosition(place, { ...input, latitude: 6.01, positionEvidence: { acquisition: "map_selected", accuracyM: null, deviceTimestamp: null } }, owner, now); expect(p.acquisition).toBe("map_selected"); expect(p.latitude).toBe(6.01); expect(p.confirmed).toBe(false); expect(p.confirmedAt).toBeNull(); expect(p.confirmedBy).toBeNull(); expect(futureStudyGeography({ position: p }).warnings).toHaveLength(2); });
  it("refuse de présenter une correction comme les coordonnées du centre", () => { expect(() => buildPosition(place, { ...input, latitude: 6.01 }, owner, now)).toThrow(); });
  it("garde la preuve GPS comme déclaration non vérifiée", () => { const p = buildPosition(place, { ...input, positionEvidence: { acquisition: "gps", accuracyM: 12.5, deviceTimestamp: now } }, owner, now); expect(p.accuracyM).toBe(12.5); expect(p.accuracyBasis).toBe("device_reported_unverified"); expect(p.deviceTimestamp).toBe(now); });
  it("refuse une précision GPS sans appareil et une preuve GPS incomplète", () => { expect(positionEvidenceSchema.safeParse({ acquisition: "map_selected", accuracyM: 12, deviceTimestamp: null }).success).toBe(false); expect(positionEvidenceSchema.safeParse({ acquisition: "gps", accuracyM: null, deviceTimestamp: now }).success).toBe(false); });
  it("ne réinterprète pas une confirmation ancienne comme une nouvelle preuve", () => { expect(readPosition({ ...place, positionConfirmed: true })).toBeNull(); });
  it("rejette une confirmation enregistrée incohérente", () => { const p = buildPosition(place, input, owner, now); expect(readPosition({ position: { ...p, confirmed: true } })).toBeNull(); });
  it("une modification produit un nouvel instantané sans toucher au précédent", () => { const old = buildPosition(place, { ...input, coordinatesConfirmed: true }, owner, now); const saved = structuredClone(old); const next = buildPosition(place, { ...input, latitude: 6.2, positionEvidence: { acquisition: "manual", accuracyM: null, deviceTimestamp: null } }, owner, "2026-12-06T08:00:00.000Z"); expect(old).toEqual(saved); expect(next.latitude).toBe(6.2); expect(next.selectedAt).not.toBe(old.selectedAt); expect(next.confirmed).toBe(false); expect(next.source).not.toBe(old.source); });
  it("prépare le contrat géographique sans autoriser le raccordement scientifique", () => { expect(futureStudyGeography({ position: buildPosition(place, { ...input, coordinatesConfirmed: true }, owner, now) }).scientificIntegrationAllowed).toBe(false); });
  it("permet un dossier non confirmé sans météo sans inventer d’entrée", () => { const parsed = dossierInput.parse({ ...input, key: place.key, geocodingRequestId: null, name: "Fixture test", nasaYear: null, retrieveSources: false }); expect(parsed.coordinatesConfirmed).toBe(false); expect(parsed.retrieveSources).toBe(false); expect(parsed.parentDossierId).toBeNull(); });
});