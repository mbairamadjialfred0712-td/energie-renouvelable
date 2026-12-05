import { useState } from "react";
import { LocateFixed, Map, MapPin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { pointSchema } from "./contracts";
import { PositionMap } from "./position-map";
import { ACQUISITION_LABELS, type PositionEvidence } from "./site-position";

export type PositionDraft = { latitude: string; longitude: string; note: string; confirmed: boolean; evidence: PositionEvidence };
export function referenceDraft(latitude: number, longitude: number): PositionDraft {
  return { latitude: String(latitude), longitude: String(longitude), note: "Coordonnées de recherche conservées ; précision terrain inconnue.", confirmed: false, evidence: { acquisition: "place_reference", accuracyM: null, deviceTimestamp: null } };
}
export function draftPoint(draft: PositionDraft) {
  if (!draft.latitude.trim() || !draft.longitude.trim()) return null;
  const result = pointSchema.safeParse({ latitude: Number(draft.latitude.replace(",", ".")), longitude: Number(draft.longitude.replace(",", ".")) });
  return result.success ? result.data : null;
}
export function PositionEditor({ value, onChange, disabled = false }: { value: PositionDraft; onChange: (value: PositionDraft) => void; disabled?: boolean }) {
  const [mapVisible, setMapVisible] = useState(false); const [gpsBusy, setGpsBusy] = useState(false); const [error, setError] = useState("");
  const point = draftPoint(value);
  const manual = (key: "latitude" | "longitude", text: string) => onChange({ ...value, [key]: text, confirmed: false, evidence: { acquisition: "manual", accuracyM: null, deviceTimestamp: null } });
  function choose(lat: number, lon: number) {
    if (disabled) return;
    onChange({ latitude: lat.toFixed(6), longitude: lon.toFixed(6), note: "Position sélectionnée sur la carte OpenStreetMap ; précision terrain inconnue.", confirmed: false, evidence: { acquisition: "map_selected", accuracyM: null, deviceTimestamp: null } });
  }
  function locate() {
    setError("");
    if (!navigator.geolocation) { setError("Géolocalisation indisponible sur cet appareil."); return; }
    setGpsBusy(true);
    navigator.geolocation.getCurrentPosition((p) => {
      setGpsBusy(false);
      const valid = pointSchema.safeParse({ latitude: p.coords.latitude, longitude: p.coords.longitude });
      if (!valid.success || !Number.isFinite(p.coords.accuracy) || p.coords.accuracy < 0 || !Number.isFinite(p.timestamp)) { setError("Position ou précision de l’appareil invalide."); return; }
      onChange({ latitude: String(p.coords.latitude), longitude: String(p.coords.longitude), note: "Position fournie par l’appareil ; origine GPS ou réseau non garantie, précision non vérifiée sur le terrain.", confirmed: false, evidence: { acquisition: "gps", accuracyM: p.coords.accuracy, deviceTimestamp: new Date(p.timestamp).toISOString() } });
    }, () => { setGpsBusy(false); setError("Position non obtenue : autorisation refusée ou signal indisponible. Aucune coordonnée remplacée."); }, { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 });
  }
  return <div className="space-y-4">
    <h3 className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" />Emplacement du projet</h3>
    <div className="flex flex-wrap gap-2"><Button type="button" variant="outline" disabled={disabled || !point} onClick={() => setMapVisible(!mapVisible)}><Map />{mapVisible ? "Masquer la carte" : "Afficher la carte"}</Button><Button type="button" variant="outline" disabled={disabled || gpsBusy} onClick={locate}><LocateFixed />{gpsBusy ? "Positionnement…" : "Position de mon appareil"}</Button></div>
    {mapVisible && point && <PositionMap latitude={point.latitude} longitude={point.longitude} onSelect={choose} />}
    <div className="grid gap-3 sm:grid-cols-2"><div className="space-y-2"><Label htmlFor="position-latitude">Latitude (WGS84)</Label><Input id="position-latitude" inputMode="decimal" value={value.latitude} disabled={disabled} onChange={(e) => manual("latitude", e.target.value)} /></div><div className="space-y-2"><Label htmlFor="position-longitude">Longitude (WGS84)</Label><Input id="position-longitude" inputMode="decimal" value={value.longitude} disabled={disabled} onChange={(e) => manual("longitude", e.target.value)} /></div></div>
    {!point && <p role="alert" className="text-sm text-destructive">Coordonnées requises : latitude de −90° à 90°, longitude de −180° à 180°.</p>}
    <p className="text-sm text-muted-foreground">{ACQUISITION_LABELS[value.evidence.acquisition]} · {value.evidence.accuracyM === null ? "Précision terrain indisponible" : `Précision déclarée : ${value.evidence.accuracyM.toLocaleString("fr-FR")} m (non vérifiée)`}</p>
    <div className="space-y-2"><Label htmlFor="position-note">Source ou justification de la position</Label><Input id="position-note" value={value.note} disabled={disabled} onChange={(e) => onChange({ ...value, note: e.target.value, confirmed: false })} /></div>
    <Label className="flex items-start gap-2 text-sm font-normal"><input type="checkbox" className="mt-1" checked={value.confirmed} disabled={disabled || !point} onChange={(e) => onChange({ ...value, confirmed: e.target.checked })} />Je confirme l’emplacement retenu pour le projet, sans certifier sa précision terrain.</Label>
    {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
  </div>;
}