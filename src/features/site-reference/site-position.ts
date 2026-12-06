import { z } from "zod";
import type { PlaceResult } from "./site-reference";

export const acquisitionSchema = z.enum(["place_reference", "map_selected", "manual", "gps"]);
export const positionEvidenceSchema = z.object({
  acquisition: acquisitionSchema,
  accuracyM: z.number().finite().nonnegative().nullable(),
  deviceTimestamp: z.string().datetime().nullable(),
}).strict().superRefine((v, ctx) => {
  if (v.acquisition !== "gps" && (v.accuracyM !== null || v.deviceTimestamp !== null))
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Seul un appareil peut fournir sa précision et sa date GPS." });
  if (v.acquisition === "gps" && (v.accuracyM === null || v.deviceTimestamp === null))
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Précision et date du relevé GPS requises." });
});
export type PositionEvidence = z.infer<typeof positionEvidenceSchema>;
export const positionSchema = z.object({
  version: z.literal(1), crs: z.literal("EPSG:4326"), latitude: z.number().finite().min(-90).max(90), longitude: z.number().finite().min(-180).max(180),
  acquisition: acquisitionSchema, source: z.string().min(1), accuracyM: z.number().finite().nonnegative().nullable(),
  accuracyBasis: z.enum(["unknown", "device_reported_unverified"]), deviceTimestamp: z.string().datetime().nullable(),
  selectedAt: z.string().datetime(), selectedBy: z.string().uuid(), confirmedAt: z.string().datetime().nullable(), confirmedBy: z.string().uuid().nullable(),
  confirmed: z.boolean(), note: z.string().min(3),
}).strict().superRefine((v, ctx) => {
  if (!positionEvidenceSchema.safeParse({ acquisition: v.acquisition, accuracyM: v.accuracyM, deviceTimestamp: v.deviceTimestamp }).success)
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Preuve d’acquisition incohérente." });
  if ((v.acquisition === "gps") !== (v.accuracyBasis === "device_reported_unverified"))
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Origine de précision incohérente." });
  if (v.confirmed ? !v.confirmedAt || v.confirmedBy !== v.selectedBy : v.confirmedAt !== null || v.confirmedBy !== null)
    ctx.addIssue({ code: z.ZodIssueCode.custom, message: "Confirmation incohérente." });
});
export type SitePosition = z.infer<typeof positionSchema>;
export const ACQUISITION_LABELS = { place_reference: "Position de recherche approximative", map_selected: "Position sélectionnée sur la carte", manual: "Coordonnées saisies manuellement", gps: "Position GPS déclarée par l’appareil" };

export function buildPosition(place: PlaceResult, input: { latitude: number; longitude: number; coordinatesConfirmed: boolean; correctionNote: string; positionEvidence: PositionEvidence }, userId: string, now: string): SitePosition {
  const evidence = positionEvidenceSchema.parse(input.positionEvidence);
  if (evidence.acquisition === "place_reference" && (input.latitude !== place.latitude || input.longitude !== place.longitude))
    throw new Error("Les coordonnées modifiées ne sont plus la position de recherche.");
  return positionSchema.parse({ version: 1, crs: "EPSG:4326", latitude: input.latitude, longitude: input.longitude,
    ...evidence, accuracyBasis: evidence.acquisition === "gps" ? "device_reported_unverified" : "unknown",
    source: evidence.acquisition === "place_reference" ? place.source : evidence.acquisition === "map_selected" ? "Sélection utilisateur sur fond OpenStreetMap" : evidence.acquisition === "gps" ? "API de géolocalisation de l’appareil — origine GPS/réseau non garantie" : "Saisie utilisateur",
    selectedAt: now, selectedBy: userId, confirmed: input.coordinatesConfirmed, confirmedAt: input.coordinatesConfirmed ? now : null,
    confirmedBy: input.coordinatesConfirmed ? userId : null, note: input.correctionNote });
}

/** Les confirmations anciennes ne permettent pas de déduire la méthode d’acquisition. */
export function readPosition(geography: unknown): SitePosition | null {
  if (!geography || typeof geography !== "object" || !("position" in geography)) return null;
  const parsed = positionSchema.safeParse(geography.position);
  return parsed.success ? parsed.data : null;
}
export function positionWarnings(position: SitePosition | null): string[] {
  if (!position) return ["Ancien dossier : méthode d’acquisition et précision non documentées. Emplacement à vérifier."];
  const warnings: string[] = [];
  if (!position.confirmed) warnings.push("Emplacement non confirmé par l’utilisateur.");
  if (position.acquisition === "place_reference") warnings.push("Position de recherche approximative : un centre de localité ou un point fournisseur ne constitue pas un relevé du projet.");
  if (position.accuracyM === null) warnings.push("Précision terrain indisponible.");
  else warnings.push("Précision déclarée par l’appareil, non vérifiée sur le terrain ; la confirmation ne la rend pas exacte.");
  return warnings;
}
/** Contrat préparatoire uniquement : aucun moteur de simulation ne l’utilise dans cette phase. */
export function futureStudyGeography(geography: unknown) {
  const position = readPosition(geography);
  return { position, warnings: positionWarnings(position), scientificIntegrationAllowed: false as const };
}