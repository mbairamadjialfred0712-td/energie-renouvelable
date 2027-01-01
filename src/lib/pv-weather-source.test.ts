import { describe, expect, it } from "vitest";
import { preparePvWeather } from "./pv-weather-source.server";
import { providerGeography } from "@/features/weather/weather-geography";
import type { SimulationRequest } from "@/features/engine/engine-contract";
const samples = Array.from({length:8760},(_,i)=>({timestamp:new Date(Date.UTC(2023,0,1)+i*3600000).toISOString().replace(".000Z","Z"),ghi:10,dni:10,dhi:10,temp_air:20,wind_speed:2}));
const raw={geometry:{type:"Point",coordinates:[1,10]}};
const snapshot=providerGeography({provider:"nasa",site:{latitude:10,longitude:1},siteId:"site",requested:{latitude:10,longitude:1},raw,providerRequestId:"provider",adapterVersion:"test",positionSource:"Site",retrievedAt:"2026-12-01T00:00:00Z"});
function db(status="validated", accessible=true, latitude=10, provenance:unknown={geographic_snapshot:snapshot}) { return { from(table:string) { return {select(){return this;},eq(){return this;},async maybeSingle(){ return {error:null,data:table==="site_weather_datasets" ? accessible ? {id:"weather",name:"test",owner_id:"owner",site_id:"site",locality_id:"loc",wind_height_m:10,status,time_standard:"UTC",radiation_unit:"Wh/m²",source:"NASA test",data_nature:"api",samples,provenance,period_start:"2023-01-01",period_end:"2023-12-31"} : null : table==="provider_requests"?{payload:raw,params:{latitude:"10.0000",longitude:"1.0000"},provider:"nasa",adapter_version:"test"}:{id:"site",latitude,longitude:1,locality_id:"loc"}};}};}} as any; }
const req: SimulationRequest = {schema_version:"1.0",engine:"photovoltaic",input_data:{latitude:{value:10,unit:"°",nature:"assumption"}},assumptions:{albedo:{value:.2,unit:"-",nature:"assumption"}},source_references:[],timeseries:null};
describe("relecture météo sous droits du demandeur",()=>{
 it("refuse une fiche inaccessible",async()=>{await expect(preparePvWeather(db("validated",false),req,"weather",true)).rejects.toThrow("inaccessible");});
 it("refuse une validation absente",async()=>{await expect(preparePvWeather(db("unverified"),req,"weather",true)).rejects.toThrow("Validez");});
 it("refuse une convention non confirmée",async()=>{await expect(preparePvWeather(db(),req,"weather",false)).rejects.toThrow("Confirmez");});
 it("utilise le snapshot historique vérifié",async()=>{const out=await preparePvWeather(db(),req,"weather",true);expect(out.request.input_data["latitude"]?.value).toBe(10);expect(out.request.timeseries?.timestamps).toHaveLength(8760);expect(out.request.engine_version).toBe("1.1.0");expect(out.provenance.geographic_snapshot.siteAtAcquisition.latitude).toBe(10);});
 it("refuse le site modifié après acquisition",async()=>{await expect(preparePvWeather(db("validated",true,11),req,"weather",true)).rejects.toThrow("site a changé");});
 it("refuse l’ancienne météo sans snapshot",async()=>{await expect(preparePvWeather(db("validated",true,10,{}),req,"weather",true)).rejects.toThrow("Ancienne météo");});
 it("refuse de remplacer silencieusement les coordonnées du calcul",async()=>{await expect(preparePvWeather(db(),{...req,input_data:{latitude:{value:90,unit:"°",nature:"assumption"}}},"weather",true)).rejects.toThrow("substitution silencieuse");});
 it("conserve les entrées, la météo et la provenance",async()=>{const before=JSON.stringify({req,samples,snapshot});await preparePvWeather(db(),req,"weather",true);expect(JSON.stringify({req,samples,snapshot})).toBe(before);});
});
