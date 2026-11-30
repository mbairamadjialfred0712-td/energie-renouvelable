import { useEffect, useRef } from "react";

export type MapPoint = { id: string; name: string; latitude: number; longitude: number; kind: "locality" | "site"; detail?: string | null };

/**
 * Carte OpenStreetMap chargée uniquement dans le navigateur.
 * Seuls les points disposant de coordonnées enregistrées sont affichés ; leur précision reste celle de leur source.
 */
export function TerritoryMap({ points, onPointSelect }: { points: MapPoint[]; onPointSelect?: (latitude: number, longitude: number) => void }) {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    let disposed = false;
    let map: import("leaflet").Map | null = null;
    (async () => {
      const L = (await import("leaflet")).default;
      await import("leaflet/dist/leaflet.css");
      if (disposed || !containerRef.current) return;
      map = L.map(containerRef.current, { scrollWheelZoom: false, zoomAnimation: false, fadeAnimation: false, markerZoomAnimation: false }).setView([7.5, -5.5], 3);
      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        maxZoom: 18,
        attribution: "© contributeurs OpenStreetMap",
      }).addTo(map);
      const bounds: Array<[number, number]> = [];
      const tokens = getComputedStyle(containerRef.current);
      if (onPointSelect) map.on("click", (e: import("leaflet").LeafletMouseEvent) => onPointSelect(e.latlng.lat, e.latlng.lng));
      for (const point of points) {
        const color = tokens.getPropertyValue(point.kind === "site" ? "--brand-highlight" : "--primary").trim();
        L.circleMarker([point.latitude, point.longitude], { radius: 7, color, fillColor: color, fillOpacity: 0.75, weight: 2 })
          .bindPopup(
            `<strong>${escapeHtml(point.name)}</strong><br/>${point.kind === "site" ? "Site d’étude" : "Localité"}${point.detail ? ` · ${escapeHtml(point.detail)}` : ""}<br/>${point.latitude.toFixed(5)}°, ${point.longitude.toFixed(5)}°`,
          )
          .addTo(map);
        bounds.push([point.latitude, point.longitude]);
      }
      const first = bounds[0];
      if (bounds.length === 1 && first) map.setView(first, 10, { animate: false });
      if (bounds.length > 1) map.fitBounds(bounds, { padding: [30, 30], animate: false });
    })();
    return () => {
      disposed = true;
      map?.stop();
      map?.remove();
    };
  }, [points, onPointSelect]);

  return <div ref={containerRef} className="relative z-0 h-[420px] w-full border border-border bg-muted" aria-label="Carte des localités et sites d’étude" />;
}

function escapeHtml(value: string) {
  return value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char] ?? char);
}
