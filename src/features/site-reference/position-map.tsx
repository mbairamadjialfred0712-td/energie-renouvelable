import { useEffect, useRef, useState } from "react";

/** Stable map/zoom across edits; Leaflet imports run only after hydration. */
export function PositionMap({ latitude, longitude, onSelect }: { latitude: number; longitude: number; onSelect: (lat: number, lon: number) => void }) {
  const container = useRef<HTMLDivElement>(null);
  const callback = useRef(onSelect); callback.current = onSelect;
  const point = useRef({ latitude, longitude }); point.current = { latitude, longitude };
  const instance = useRef<{ map: import("leaflet").Map; marker: import("leaflet").Marker } | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let disposed = false;
    void (async () => {
      try {
        const L = (await import("leaflet")).default;
        await import("leaflet/dist/leaflet.css");
        if (disposed || !container.current) return;
        const p = point.current;
        const map = L.map(container.current, { scrollWheelZoom: true, zoomAnimation: false }).setView([p.latitude, p.longitude], 14);
        const tiles = L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 18, attribution: "© contributeurs OpenStreetMap" }).addTo(map);
        tiles.on("tileerror", () => { if (!disposed) setError("Fond cartographique indisponible. Les coordonnées restent saisissables."); });
        const icon = L.divIcon({ className: "site-position-marker", html: '<span class="block h-6 w-6 rounded-full border-4 border-background bg-primary shadow-md"></span>', iconSize: [24, 24], iconAnchor: [12, 12] });
        const marker = L.marker([p.latitude, p.longitude], { draggable: true, icon, autoPan: true, title: "Emplacement du projet", keyboard: true }).addTo(map);
        marker.on("dragend", () => { const p = marker.getLatLng(); callback.current(p.lat, p.lng); });
        map.on("click", (e: import("leaflet").LeafletMouseEvent) => { callback.current(e.latlng.lat, e.latlng.lng); });
        instance.current = { map, marker };
      } catch { if (!disposed) setError("Carte indisponible. Vous pouvez saisir les coordonnées."); }
    })();
    return () => { disposed = true; instance.current?.map.remove(); instance.current = null; };
  }, []);
  useEffect(() => {
    const current = instance.current;
    if (!current) return;
    current.marker.setLatLng([latitude, longitude]);
    if (!current.map.getBounds().contains([latitude, longitude])) current.map.panTo([latitude, longitude], { animate: false });
  }, [latitude, longitude]);
  return <div><div ref={container} role="region" aria-label="Carte de sélection de l’emplacement" className="relative z-0 h-[360px] w-full border border-border bg-muted" />{error && <p role="alert" className="mt-2 text-sm text-destructive">{error}</p>}</div>;
}