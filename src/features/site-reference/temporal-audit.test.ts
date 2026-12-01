/** Synthetic clock cases only; these are not site observations or scientific approval. */
import { describe, expect, it } from "vitest";
import { analyzeHourly, annualSum } from "./site-reference";

const utcYear = () => Array.from({ length: 8760 }, (_, i) => new Date(Date.UTC(2023, 0, 1) + i * 3600000).toISOString().replace(".000Z", "Z"));

describe("PROMPT 26 — frontières temporelles sans correction", () => {
  it("accepte exactement 8760 libellés UTC complets", () => {
    const r = analyzeHourly(utcYear());
    expect(r.count).toBe(8760); expect(r.status).toBe("complete_8760");
  });
  it("ne confond pas une heure locale sans fuseau avec UTC", () => {
    const r = analyzeHourly(utcYear().map((t) => t.slice(0, -1)));
    expect(r.invalid).toBe(8760); expect(r.pvCompatible).toBe(false);
  });
  it("refuse un suffixe local +01:00 plutôt que le réinterpréter", () => {
    const r = analyzeHourly(utcYear().map((t) => t.replace("Z", "+01:00")));
    expect(r.invalid).toBe(8760); expect(r.status).toBe("invalid");
  });
  it("un instant rayonnement décalé de 0,1213 h ne devient pas un début d’intervalle", () => {
    const shifted = utcYear().map((t) => new Date(Date.parse(t) + .1213 * 3600000).toISOString());
    expect(shifted[0]).toBe("2023-01-01T00:07:16.680Z");
    const r = analyzeHourly(shifted); expect(r.invalid).toBe(8760); expect(r.pvCompatible).toBe(false);
  });
  it("une conversion UTC vers UTC+1 préserve l’instant mais déborde l’année locale", () => {
    const local = utcYear().map((t) => new Date(Date.parse(t) + 3600000).toISOString().replace("Z", "+01:00"));
    const first = local[0], last = local.at(-1), utcFirst = utcYear()[0];
    if (!first || !last || !utcFirst) throw new Error("Fixture vide");
    expect(Date.parse(first)).toBe(Date.parse(utcFirst));
    expect(last).toBe("2024-01-01T00:00:00.000+01:00");
  });
  it("des zéros nocturnes explicites restent zéro, les données absentes restent absentes", () => {
    expect(annualSum([0, 500, 0])).toBe(.5);
    expect(annualSum([0, null, 0])).toBeNull();
  });
});