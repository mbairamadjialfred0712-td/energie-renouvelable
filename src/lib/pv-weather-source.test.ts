import { describe, expect, it } from "vitest";
import { preparePvWeather } from "./pv-weather-source.server";
import type { SimulationRequest } from "@/features/engine/engine-contract";
const samples = Array.from({length:8760},(_,i)=>({timestamp:new Date(Date.UTC(2023,0,1)+i*3600000).toISOString().replace(".000Z","Z"),ghi:10,dni:10,dhi:10,temp_air:20,wind_speed:2}));
function db(status="validated", accessible=true) { return { from(table:string) { return {select(){return this;},eq(){return this;},async maybeSingle(){ return {error:null,data:table==="site_weather_datasets" ? accessible ? {id:"weather",name:"test",owner_id:"owner",site_id:"site",locality_id:"loc",wind_height_m:10,status,time_standard:"UTC",radiation_unit:"Wh/m²",source:"NASA test",data_nature:"api",samples,provenance:{},period_start:"2023-01-01",period_end:"2023-12-31"} : null : {id:"site",latitude:10,longitude:1,locality_id:"loc"}};}};}} as any; }
const req: SimulationRequest = {schema_version:"1.0",engine:"photovoltaic",input_data:{latitude:{value:90,unit:"°",nature:"assumption"}},assumptions:{albedo:{value:.2,unit:"-",nature:"assumption"}},source_references:[],timeseries:null};
describe("relecture météo sous droits du demandeur",()=>{
 it("refuse une fiche inaccessible",async()=>{await expect(preparePvWeather(db("validated",false),req,"weather",true)).rejects.toThrow("inaccessible");});
 it("refuse une validation absente même si le navigateur l’affirme",async()=>{await expect(preparePvWeather(db("unverified"),req,"weather",true)).rejects.toThrow("Validez");});
 it("refuse une convention non confirmée",async()=>{await expect(preparePvWeather(db(),req,"weather",false)).rejects.toThrow("Confirmez");});
 it("reconstruit les séries et coordonnées sans faire confiance au navigateur",async()=>{const out=await preparePvWeather(db(),req,"weather",true);expect(out.request.input_data["latitude"]?.value).toBe(10);expect(out.request.timeseries?.timestamps).toHaveLength(8760);expect(out.request.engine_version).toBe("1.1.0");expect(out.provenance.native_radiation_unit).toBe("Wh/m²");expect(out.request.source_references.at(-1)?.record_id).toBe("weather");});
});
