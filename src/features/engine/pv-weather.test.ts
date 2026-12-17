import { describe, it, expect } from "vitest";
import { selectPvWeather, assertBatteryCalendar } from "./pv-weather";
function year(y: number) { const rows = []; for (let t = Date.UTC(y,0,1); t < Date.UTC(y+1,0,1); t += 3600000) rows.push({ timestamp: new Date(t).toISOString().replace(".000Z","Z"), ghi: rows.length, dni: 0, dhi: 0, temp_air: 20, wind_speed: 2 }); return rows; }
const base = {status:"validated",time_standard:"UTC",radiation_unit:"W/m²"};
describe("fiche météo vers PV", () => {
 it("bloque les fiches non validées", () => expect(() => selectPvWeather({...base,status:"unverified",samples:year(2023)})).toThrow("Validez"));
 it("préserve chaque ligne PVGIS et l’heure énergétique avec offset séparé", () => { const r = selectPvWeather({...base,samples:year(2023),pvgis:{offset:.1213,database:"PVGIS-SARAH3"}}); expect(r.timestamps[7]).toBe("2023-01-01T07:00:00"); expect(r.series["ghi"]?.values[7]).toBe(7); expect(r.solarOffset).toBe(.1213); expect(r.warnings).toContain("méthode horaire non validée"); });
 it("exclut uniquement le 29 février sans toucher à la fiche", () => { const rows = year(2024); const r = selectPvWeather({...base,samples:rows}); expect(rows).toHaveLength(8784); expect(r.timestamps).toHaveLength(8760); expect(r.omittedHours).toBe(24); expect(r.timestamps[1415]).toBe("2024-02-28T23:00:00"); expect(r.timestamps[1416]).toBe("2024-03-01T00:00:00"); expect(r.series["ghi"]?.values[1416]).toBe(1440); expect(r.leapConvention).toBe("omit_feb29"); });
 it("refuse le passage à la batterie d’un PV sans 29 février", () => expect(() => assertBatteryCalendar({timeseries:{leap_day_convention:"omit_feb29"}})).toThrow("ne peut pas"));
 it("explicite l’interprétation horaire NASA sans modifier les valeurs", () => { const r = selectPvWeather({...base,radiation_unit:"Wh/m²",samples:year(2023)}); expect(r.series["ghi"]?.values[5]).toBe(5); expect(r.warnings.join()).toContain("division par 1 h"); });
 it("refuse les séries courtes ou trouées", () => expect(() => selectPvWeather({...base,samples:year(2023).slice(1)})).toThrow());
 it("refuse un décalage solaire manquant ou incompatible", () => expect(() => selectPvWeather({...base,samples:year(2023),pvgis:{offset:NaN,database:"PVGIS-SARAH3"}})).toThrow("Métadonnées"));
});
