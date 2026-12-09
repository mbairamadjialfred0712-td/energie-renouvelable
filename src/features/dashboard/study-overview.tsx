import { Link } from "@tanstack/react-router";
import { MapPin, CloudSun, AlertTriangle, FlaskConical, ArrowUpRight } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { summarizeStudyPipeline } from "./study-pipeline";

type Pipeline = ReturnType<typeof summarizeStudyPipeline>;
const statusLabels: Record<string, string> = { unverified: "Non vérifiée", in_review: "À examiner", validated: "Validée", rejected: "Rejetée", archived: "Archivée", draft: "Brouillon", queued: "En attente", running: "En cours", completed: "Terminée", failed: "Échouée" };
const date = (value: string) => new Date(value).toLocaleDateString("fr-FR");
export function StudyOverview({ data }: { data: Pipeline }) {
  return <section className="mb-8 border-b border-border pb-8" aria-label="Suivi des études">
    <div className="grid gap-8 lg:grid-cols-3">
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 text-primary" />Dossiers de site <span className="text-muted-foreground tabular-nums">{data.dossiers}</span></h2><Link to="/geography/reference" aria-label="Tous les dossiers de site" className="text-primary"><ArrowUpRight className="h-4 w-4" /></Link></div>
        <p className="mt-2 text-xs text-muted-foreground">PVGIS référencé : {data.dossiersWithPvgis} · NASA référencé : {data.dossiersWithNasa} · Fiche météo liée : {data.dossiersWithWeather}</p>
        <ul className="mt-3 divide-y divide-border">{data.recentDossiers.map((d) => <li key={d.id} className="py-3"><Link to="/geography/reference/$id" params={{ id: d.id }} className="block break-words text-sm font-medium text-primary">{d.name}</Link><p className="mt-1 text-xs text-muted-foreground">{date(d.created_at)}</p></li>)}</ul>
        {!data.dossiers && <p className="mt-4 text-sm text-muted-foreground">Aucun dossier de site enregistré.</p>}
      </div>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-semibold"><CloudSun className="h-4 w-4 text-primary" />Fiches météo <span className="text-muted-foreground tabular-nums">{data.weather}</span></h2><Link to="/geography/weather" aria-label="Toutes les fiches météo" className="text-primary"><ArrowUpRight className="h-4 w-4" /></Link></div>
        <div className="mt-2 flex flex-wrap gap-2">{Object.entries(data.weatherByStatus).map(([status, n]) => <Badge key={status} variant="outline">{statusLabels[status] ?? status} : {n}</Badge>)}</div>
        <ul className="mt-3 divide-y divide-border">{data.recentWeather.map((w) => <li key={w.id} className="py-3"><Link to="/geography/weather/$id" params={{ id: w.id }} className="block break-words text-sm font-medium text-primary">{w.name}</Link><p className="mt-1 break-words text-xs text-muted-foreground">{w.source || "Source non renseignée"} · {statusLabels[w.status] ?? w.status}</p></li>)}</ul>
        {!data.weather && <p className="mt-4 text-sm text-muted-foreground">Aucune fiche météo enregistrée.</p>}
      </div>
      <div className="min-w-0">
        <div className="flex items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-semibold"><FlaskConical className="h-4 w-4 text-primary" />État des simulations</h2><Link to="/simulations" aria-label="Toutes les simulations" className="text-primary"><ArrowUpRight className="h-4 w-4" /></Link></div>
        <div className="mt-2 flex flex-wrap gap-2">{Object.entries(data.simulationsByStatus).map(([status, n]) => <Badge key={status} variant={status === "failed" ? "destructive" : "outline"}>{statusLabels[status] ?? status} : {n}</Badge>)}</div>
        <ul className="mt-3 divide-y divide-border">{data.recentSimulations.map((s) => <li key={s.id} className="py-3"><Link to="/simulations/$id/results" params={{ id: s.id }} className="block break-words text-sm font-medium text-primary">{s.name}</Link><p className="mt-1 text-xs text-muted-foreground">{statusLabels[s.status] ?? s.status} · {date(s.updated_at)}</p></li>)}</ul>
        {!data.recentSimulations.length && <p className="mt-4 text-sm text-muted-foreground">Aucune simulation enregistrée.</p>}
      </div>
    </div>
    <div className="mt-6 border-t border-border pt-5">
      <h2 className="flex items-center gap-2 text-sm font-semibold"><AlertTriangle className="h-4 w-4 text-primary" />Positions à confirmer <span className="text-muted-foreground">{data.toConfirm.length}</span></h2>
      {!data.toConfirm.length ? <p className="mt-2 text-sm text-muted-foreground">Aucune position en attente de confirmation.</p> : <ul className="mt-3 grid gap-3 md:grid-cols-2">{data.toConfirm.map((d) => <li key={d.id} className="min-w-0"><Link to="/geography/reference/$id" params={{ id: d.id }} className="break-words text-sm font-medium text-primary">{d.name}</Link><p className="text-xs text-muted-foreground">{d.reason}</p></li>)}</ul>}
    </div>
  </section>;
}
