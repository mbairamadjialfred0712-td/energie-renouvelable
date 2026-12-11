import { Link } from "@tanstack/react-router";
import { MapPin, CloudSun, AlertTriangle, FlaskConical, ArrowUpRight, FolderKanban, History, Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ACQUISITION_LABELS } from "@/features/site-reference/site-position";
import type { summarizeStudyPipeline } from "./study-pipeline";

type Pipeline = ReturnType<typeof summarizeStudyPipeline>;
const statusLabels: Record<string, string> = { unverified: "Non vérifiée", in_review: "À examiner", validated: "Validée", rejected: "Rejetée", archived: "Archivée", draft: "Brouillon", queued: "En attente", running: "En cours", completed: "Terminée", failed: "Échouée" };
const date = (value: string | null | undefined) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString("fr-FR") : "—";
const coord = (v: number | null) => v === null ? "—" : v.toFixed(5);
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
type Target = "/geography/reference" | "/geography/weather" | "/projects" | "/simulations";

function Panel({ title, icon: Icon, to, label, children }: { title: string; icon: typeof MapPin; to: Target; label: string; children: React.ReactNode }) {
  return <section className="min-w-0 rounded-lg border border-border bg-background p-5"><div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><h2 className="flex min-w-0 items-center gap-2 font-semibold"><Icon className="h-4 w-4 shrink-0 text-primary" />{title}</h2><Button asChild variant="ghost" size="sm"><Link to={to}>{label}<ArrowUpRight /></Link></Button></div>{children}</section>;
}
const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>;

export function StudyIndicators({ data, projects }: { data: Pipeline; projects: number }) {
  const cards: { label: string; value: number; hint: string; to: Target; icon: typeof MapPin }[] = [
    { label: "Sites d’étude enregistrés", value: data.dossiers, hint: `${data.toConfirm.length} position(s) à confirmer`, to: "/geography/reference", icon: MapPin },
    { label: "Fiches météo disponibles", value: data.weather, hint: "Données d’entrée, pas des simulations", to: "/geography/weather", icon: CloudSun },
    { label: "Projets enregistrés", value: projects, hint: "Vos projets accessibles", to: "/projects", icon: FolderKanban },
    { label: "Simulations exécutées", value: data.executedSimulations, hint: `${data.simulationsByStatus["completed"] ?? 0} terminée(s) · ${data.simulationsByStatus["failed"] ?? 0} échouée(s)`, to: "/simulations", icon: FlaskConical },
    { label: "Fiches météo à valider", value: data.pendingWeather, hint: "Statut « non vérifiée » ou « à examiner »", to: "/geography/weather", icon: AlertTriangle },
  ];
  return <div className="mb-8 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{cards.map((c) => <Link key={c.label} to={c.to} className="rounded-lg border border-border bg-background p-4 transition-colors hover:border-primary"><div className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 text-muted-foreground"><span className="min-w-0 text-sm">{c.label}</span><c.icon className="h-4 w-4 text-primary" /></div><p className="mt-3 text-3xl font-semibold tabular-nums">{fmt(c.value)}</p><p className="mt-1 text-xs text-muted-foreground">{c.hint}</p></Link>)}</div>;
}

export function StudyOverview({ data }: { data: Pipeline }) {
  return <div className="mb-8 space-y-6">
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Sites d’étude" icon={MapPin} to="/geography/reference" label="Rechercher">
        {!data.recentDossiers.length ? <Empty>Aucun dossier de site. Lancez une recherche de lieu pour créer votre première étude.</Empty> :
          <ul className="divide-y divide-border">{data.recentDossiers.map((d) => <li key={d.id}><Link to="/geography/reference/$id" params={{ id: d.id }} aria-label={`Ouvrir le dossier ${d.name}`} className="grid gap-2 rounded-md py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0"><p className="break-words text-sm font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{[d.locality, d.country].filter(Boolean).join(" · ") || "Localité non renseignée"} · {coord(d.latitude)}, {coord(d.longitude)}</p>
              <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="outline">{d.acquisition ? ACQUISITION_LABELS[d.acquisition] : "Méthode non documentée"}</Badge><Badge variant={d.confirmed ? "secondary" : "outline"}>{d.confirmed ? "Position confirmée" : "Position à confirmer"}</Badge><Badge variant="outline">{d.weatherCount} fiche(s) météo</Badge></div>
              <p className="mt-1 text-xs text-muted-foreground">Dernière activité : {date(d.lastActivity)}</p></div>
            <span className="flex items-center gap-1 text-sm text-primary">Ouvrir<ArrowUpRight className="h-4 w-4" /></span></Link></li>)}</ul>}
      </Panel>
      <Panel title="Données météorologiques" icon={CloudSun} to="/geography/weather" label="Toutes">
        {!data.recentWeather.length ? <Empty>Aucune fiche météo. Elles se préparent depuis un dossier de site ou par import.</Empty> :
          <ul className="divide-y divide-border">{data.recentWeather.map((w) => { const typical = /tmy/i.test(w.method ?? ""); return <li key={w.id}><Link to="/geography/weather/$id" params={{ id: w.id }} aria-label={`Ouvrir la fiche météo ${w.name}`} className="grid gap-2 rounded-md py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0"><p className="break-words text-sm font-medium">{w.siteName ?? w.name}</p><p className="break-words text-xs text-muted-foreground">{w.source || "Source non renseignée"} · {date(w.period_start)} → {date(w.period_end)} · {w.hours == null ? "heures non lues" : `${fmt(w.hours)} h`}</p>
              <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="outline">{w.method ? (typical ? "Année typique" : "Année réelle / série importée") : "Type non documenté"}</Badge><Badge variant={w.status === "validated" ? "secondary" : "outline"}>{w.status === "validated" ? "Validée" : `${statusLabels[w.status] ?? w.status} — non validée scientifiquement`}</Badge></div>
              <p className="mt-1 text-xs text-muted-foreground">Récupérée le {date(w.retrievedAt ?? w.created_at)}</p></div>
            <span className="flex items-center gap-1 text-sm text-primary">Ouvrir<ArrowUpRight className="h-4 w-4" /></span></Link></li>; })}</ul>}
        <p className="mt-3 text-xs text-muted-foreground">Les années typiques PVGIS ne sont pas encore raccordées aux calculs PV : leur convention horaire attend une validation scientifique.</p>
      </Panel>
    </div>
    <Panel title="Simulations récentes" icon={FlaskConical} to="/simulations" label="Toutes">
      {!data.recentSimulations.length ? <Empty>Aucune simulation enregistrée.</Empty> : <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{data.recentSimulations.map((s) => <li key={s.id}><Link to="/simulations/$id/results" params={{ id: s.id }} aria-label={`Ouvrir la simulation ${s.name}`} className="flex h-full flex-col gap-3 rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><p className="break-words text-sm font-medium">{s.name}</p><div className="flex flex-wrap items-center gap-2"><Badge variant={s.status === "failed" ? "destructive" : "outline"}>{statusLabels[s.status] ?? s.status}</Badge><span className="text-xs text-muted-foreground">{date(s.updated_at)}</span></div><span className="mt-auto flex items-center gap-1 text-sm text-primary">Ouvrir<ArrowUpRight className="h-4 w-4" /></span></Link></li>)}</ul>}
    </Panel>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Panel title="État des études" icon={FolderKanban} to="/projects" label="Mes projets">
        {!data.recentProjects.length ? <Empty>Aucun projet enregistré.</Empty> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Projet</th><th className="px-2">Géographie</th><th className="px-2">Météo (localité)</th><th className="px-2">Préparée</th><th className="px-2">Exécutée</th><th className="px-2">Rapport</th></tr></thead>
          <tbody>{data.recentProjects.map((p) => <tr key={p.id} className="border-b border-border"><td className="py-3"><Link to="/projects/$id" params={{ id: p.id }} className="font-medium text-primary">{p.name}</Link></td><td className="px-2">{p.geography ? <Check className="h-4 w-4 text-primary" aria-label="Coordonnées disponibles" /> : <Minus className="h-4 w-4 text-muted-foreground" aria-label="Non renseignée" />}</td><td className="px-2 tabular-nums">{p.weather === null ? "Localité non liée" : p.weather}</td><td className="px-2 tabular-nums">{p.prepared}</td><td className="px-2 tabular-nums">{p.completed}{p.failed ? ` (+${p.failed} échouée)` : ""}</td><td className="px-2 text-muted-foreground">{p.reports ? p.reports : "Génération non disponible"}</td></tr>)}</tbody></table></div>}
      </Panel>
      <Panel title="Activité récente" icon={History} to="/simulations" label="Simulations">
        {!data.activity.length ? <Empty>Aucune opération enregistrée.</Empty> : <ol className="space-y-3">{data.activity.map((a) => <li key={`${a.kind}-${a.id}`} className="border-l-2 border-primary/40 pl-3"><p className="text-xs text-muted-foreground">{date(a.at)} · {a.label}</p><p className="break-words text-sm">{a.name}</p></li>)}</ol>}
        <p className="mt-3 text-xs text-muted-foreground">Reconstituée à partir des dates enregistrées ; aucun journal d’activité dédié n’existe.</p>
      </Panel>
    </div>
    {data.toConfirm.length > 0 && <section className="rounded-lg border border-border bg-muted/40 p-4"><h2 className="flex items-center gap-2 text-sm font-semibold"><AlertTriangle className="h-4 w-4 text-primary" />Positions à confirmer ({data.toConfirm.length})</h2><ul className="mt-2 grid gap-2 md:grid-cols-2">{data.toConfirm.map((d) => <li key={d.id}><Link to="/geography/reference/$id" params={{ id: d.id }} className="text-sm font-medium text-primary">{d.name}</Link><span className="text-xs text-muted-foreground"> — {d.reason}</span></li>)}</ul></section>}
  </div>;
}
