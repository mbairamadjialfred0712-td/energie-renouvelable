import { Link } from "@tanstack/react-router";
import { ShieldCheck, Sun, Wind, Leaf, Zap, MapPin, CloudSun, AlertTriangle, FlaskConical, ArrowUpRight, FolderKanban, History, Check, Minus } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TerritoryMap } from "@/features/geography/territory-map";
import { ACQUISITION_LABELS } from "@/features/site-reference/site-position";
import type { summarizeStudyPipeline } from "./study-pipeline";

type Pipeline = ReturnType<typeof summarizeStudyPipeline>;
const statusLabels: Record<string, string> = { unverified: "Non vérifiée", in_review: "À examiner", validated: "Validée", rejected: "Rejetée", archived: "Archivée", draft: "Brouillon", queued: "En attente", running: "En cours", completed: "Terminée", failed: "Échouée" };
const date = (value: string | null | undefined) => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleDateString("fr-FR") : "—";
const coord = (v: number | null) => v === null ? "—" : v.toFixed(5);
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
type Target = "/geography/reference" | "/geography/weather" | "/projects" | "/simulations" | "/resources";

function Panel({ title, icon: Icon, to, label, children }: { title: string; icon: typeof MapPin; to: Target; label: string; children: React.ReactNode }) {
  return <section className="min-w-0 rounded-lg border border-border bg-card p-5 shadow-xs"><div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><h2 className="flex min-w-0 items-center gap-2 font-semibold"><Icon className="h-4 w-4 shrink-0 text-primary" />{title}</h2><Button asChild variant="ghost" size="sm"><Link to={to}>{label}<ArrowUpRight /></Link></Button></div>{children}</section>;
}
const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>;

const tone = (status: string) => status === "validated" ? "border-success/40 bg-success/10 text-success-foreground" : status === "rejected" ? "border-destructive/40 bg-destructive/10 text-destructive" : status === "archived" ? "text-muted-foreground" : "border-warning/50 bg-warning/10 text-warning-foreground";

/** data undefined = chargement ou erreur : jamais de zéro affiché à la place d’une valeur inconnue. */
export function StudyIndicators({ data, projects, failed }: { data: Pipeline | undefined; projects: number | undefined; failed: boolean }) {
  const toValidate = data ? data.pendingWeather + data.toConfirm.length : undefined;
  const cards: { label: string; value: number | undefined; hint: string; to: Target; icon: typeof MapPin; warn?: boolean }[] = [
    { label: "Sites d’étude enregistrés", value: data?.dossiers, hint: data?.dossiers === 0 ? "Aucun dossier : recherchez un lieu" : "Vos dossiers de site", to: "/geography/reference", icon: MapPin },
    { label: "Fiches météorologiques", value: data?.weather, hint: "Données d’entrée, pas des simulations", to: "/geography/weather", icon: CloudSun },
    { label: "Projets enregistrés", value: projects, hint: projects === 0 ? "Aucun projet enregistré" : "Vos projets accessibles", to: "/projects", icon: FolderKanban },
    { label: "Simulations exécutées", value: data?.executedSimulations, hint: data ? `${data.simulationsByStatus["completed"] ?? 0} terminée(s) · ${data.simulationsByStatus["failed"] ?? 0} échouée(s) · préparées exclues` : "Terminées ou échouées", to: "/simulations", icon: FlaskConical },
    { label: "Données à valider", value: toValidate, hint: data ? `${data.pendingWeather} fiche(s) météo · ${data.toConfirm.length} position(s)` : "Fiches météo et positions", to: "/geography/weather", icon: AlertTriangle, warn: !!toValidate },
  ];
  return <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{cards.map((c) => <Link key={c.label} to={c.to} className="group rounded-lg border border-border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary hover:shadow-sm focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring">
    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-2"><span className="min-w-0 text-sm text-muted-foreground">{c.label}</span><span className={`grid h-8 w-8 place-items-center rounded-md ${c.warn ? "bg-warning/15 text-warning-foreground" : "bg-primary/10 text-primary"}`}><c.icon className="h-4 w-4" /></span></div>
    {c.value === undefined ? (failed ? <p className="mt-2 text-3xl font-semibold text-muted-foreground" aria-label="Valeur indisponible">—</p> : <div className="mt-3 h-8 w-16 animate-pulse rounded bg-muted" role="status" aria-label="Chargement" />) : <p className="mt-2 text-3xl font-semibold tabular-nums">{fmt(c.value)}</p>}
    <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p></Link>)}</div>;
}

type Coverage = { resourcesByType: Record<string, number>; resourcesValidated: number; resources: number };
function Bar({ label, value, total, note }: { label: string; value: number; total: number; note?: string }) {
  const pct = total > 0 ? Math.round((value / total) * 100) : null;
  return <li><div className="flex items-baseline justify-between gap-3 text-sm"><span>{label}</span><span className="tabular-nums text-muted-foreground">{value} / {total}{pct !== null && ` · ${pct} %`}</span></div><div className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary transition-all" style={{ width: `${pct ?? 0}%` }} /></div>{note && <p className="mt-1 text-xs text-muted-foreground">{note}</p>}</li>;
}

export function StudyProgress({ data }: { data: Pipeline }) {
  const n = data.dossierProgress.created; const sims = data.simulationsByStatus;
  const prepared = (sims["draft"] ?? 0) + (sims["queued"] ?? 0) + (sims["running"] ?? 0);
  return <Panel title="État des études" icon={FolderKanban} to="/geography/reference" label="Dossiers">
    {!n ? <Empty>Aucun dossier enregistré : aucune progression à calculer.</Empty> : <ul className="space-y-4"><Bar label="Dossier créé" value={n} total={n} /><Bar label="Données météorologiques disponibles" value={data.dossierProgress.withWeather} total={n} /><Bar label="Position confirmée" value={n - data.toConfirm.length} total={n} /></ul>}
    <dl className="mt-5 grid grid-cols-3 gap-3 border-t border-border pt-4 text-center"><div><dt className="text-xs text-muted-foreground">Simulations préparées</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{prepared}</dd></div><div><dt className="text-xs text-muted-foreground">Simulations exécutées</dt><dd className="mt-1 text-xl font-semibold tabular-nums">{data.executedSimulations}</dd></div><div><dt className="text-xs text-muted-foreground">Rapports générés</dt><dd className="mt-1 text-sm text-muted-foreground">Génération non disponible</dd></div></dl>
    <p className="mt-3 text-xs text-muted-foreground">Les simulations sont rattachées aux projets, pas aux dossiers de site : elles sont comptées, sans pourcentage par dossier.</p>
  </Panel>;
}

export function DataCoverage({ data, coverage }: { data: Pipeline; coverage: Coverage }) {
  const rows = [
    { icon: Sun, label: "Solaire", value: `${coverage.resourcesByType["solar"] ?? 0} fiche(s) de ressource` },
    { icon: CloudSun, label: "Météo", value: Object.entries(data.weatherBySource).map(([k, v]) => `${k} : ${v}`).join(" · ") || "Aucune fiche" },
    { icon: Wind, label: "Éolien", value: `${coverage.resourcesByType["wind"] ?? 0} fiche(s) de ressource` },
    { icon: Leaf, label: "Biomasse", value: `${coverage.resourcesByType["biomass"] ?? 0} fiche(s) de ressource` },
    { icon: Zap, label: "Réseaux électriques", value: "Aucune source intégrée" },
  ];
  return <Panel title="Couverture des données énergétiques" icon={ShieldCheck} to="/resources" label="Ressources">
    <ul className="divide-y divide-border">{rows.map((r) => <li key={r.label} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 py-2.5"><r.icon className="h-4 w-4 text-primary" /><div className="min-w-0 sm:flex sm:items-baseline sm:justify-between sm:gap-3"><p className="text-sm font-medium">{r.label}</p><p className="break-words text-xs text-muted-foreground">{r.value}</p></div></li>)}</ul>
    <p className="mt-3 text-xs text-muted-foreground">{coverage.resourcesValidated} fiche(s) de ressource validée(s) sur {coverage.resources}. Inventaire de vos données enregistrées : aucun taux de couverture territoriale n’est calculé. PVGIS et NASA POWER sont des données de grille modélisées, pas des mesures sur site.</p>
  </Panel>;
}

export function StudyOverview({ data, coverage }: { data: Pipeline; coverage: Coverage }) {
  const sitePoints = data.recentDossiers.flatMap((d) => d.latitude !== null && d.longitude !== null ? [{ id: d.id, name: d.name, latitude: d.latitude, longitude: d.longitude, kind: "site" as const, detail: d.confirmed ? "Position confirmée" : "Position à confirmer" }] : []);
  return <div className="mb-8 space-y-6">
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Mes sites d’étude récents" icon={MapPin} to="/geography/reference" label="Voir tous">
        {!data.recentDossiers.length ? <Empty>Aucun dossier de site. <Link to="/geography/reference" className="font-medium text-primary underline">Recherchez un lieu</Link> pour créer votre première étude.</Empty> :
          <ul className="divide-y divide-border">{data.recentDossiers.map((d) => <li key={d.id}><Link to="/geography/reference/$id" params={{ id: d.id }} aria-label={`Ouvrir le dossier ${d.name}`} className="grid gap-2 rounded-md py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0"><p className="break-words text-sm font-medium">{d.name}</p><p className="text-xs text-muted-foreground">{[d.locality, d.country].filter(Boolean).join(" · ") || "Localité non renseignée"} · {coord(d.latitude)}, {coord(d.longitude)}</p>
              <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="outline">{d.acquisition ? ACQUISITION_LABELS[d.acquisition] : "Méthode non documentée"}</Badge><Badge variant="outline" className={tone(d.confirmed ? "validated" : "unverified")}>{d.confirmed ? "Position confirmée" : "Position à confirmer"}</Badge><Badge variant="outline">{d.weatherCount} fiche(s) météo</Badge></div>
              <p className="mt-1 text-xs text-muted-foreground">Créé le {date(d.created_at)} · dernière activité {date(d.lastActivity)}</p></div>
            <span className="flex items-center gap-1 text-sm text-primary">Ouvrir<ArrowUpRight className="h-4 w-4" /></span></Link></li>)}</ul>}
        {sitePoints.length > 0 && <div className="mt-3 overflow-hidden rounded-md border border-border"><TerritoryMap points={sitePoints} /></div>}
        {data.recentDossiers.length > 0 && <p className="mt-2 text-xs text-muted-foreground">Une position non confirmée peut être le centre d’une localité, pas l’emplacement exact du projet. Altitude non enregistrée dans les dossiers.</p>}
      </Panel>
      <Panel title="Données météorologiques récentes" icon={CloudSun} to="/geography/weather" label="Voir toutes">
        {!data.recentWeather.length ? <Empty>Aucune fiche météo. Elles se préparent depuis un dossier de site ou par import.</Empty> :
          <ul className="divide-y divide-border">{data.recentWeather.map((w) => { const typical = /tmy/i.test(w.method ?? ""); return <li key={w.id}><Link to="/geography/weather/$id" params={{ id: w.id }} aria-label={`Ouvrir la fiche météo ${w.name}`} className="grid gap-2 rounded-md py-3 transition-colors hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div className="min-w-0"><p className="break-words text-sm font-medium">{w.siteName ?? w.name}</p><p className="break-words text-xs text-muted-foreground">{w.source || "Source non renseignée"} · {date(w.period_start)} → {date(w.period_end)} · {w.hours == null ? "heures non lues" : `${fmt(w.hours)} h`}</p>
              <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="outline">{w.method ? (typical ? "Année typique" : "Année réelle / série importée") : "Type non documenté"}</Badge><Badge variant="outline" className={tone(w.status)}>{w.status === "validated" ? "Validée scientifiquement" : `${statusLabels[w.status] ?? w.status} — non validée scientifiquement`}</Badge></div>
              <p className="mt-1 text-xs text-muted-foreground">Récupérée le {date(w.retrievedAt ?? w.created_at)}</p></div>
            <span className="flex items-center gap-1 text-sm text-primary">Ouvrir<ArrowUpRight className="h-4 w-4" /></span></Link></li>; })}</ul>}
        <p className="mt-3 text-xs text-muted-foreground">Les années typiques PVGIS ne sont pas encore raccordées aux calculs PV : leur convention horaire attend une validation scientifique.</p>
      </Panel>
    </div>
    <Panel title="Simulations récentes" icon={FlaskConical} to="/simulations" label="Toutes">
      {!data.recentSimulations.length ? <Empty>Aucune simulation enregistrée.</Empty> : <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{data.recentSimulations.map((s) => <li key={s.id}><Link to="/simulations/$id/results" params={{ id: s.id }} aria-label={`Ouvrir la simulation ${s.name}`} className="flex h-full flex-col gap-3 rounded-md border border-border p-4 transition-colors hover:border-primary hover:bg-muted/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><p className="break-words text-sm font-medium">{s.name}</p><div className="flex flex-wrap items-center gap-2"><Badge variant={s.status === "failed" ? "destructive" : "outline"}>{statusLabels[s.status] ?? s.status}</Badge><span className="text-xs text-muted-foreground">{date(s.updated_at)}</span></div><span className="mt-auto flex items-center gap-1 text-sm text-primary">Ouvrir<ArrowUpRight className="h-4 w-4" /></span></Link></li>)}</ul>}
    </Panel>
    <div className="grid gap-6 xl:grid-cols-2"><StudyProgress data={data} /><DataCoverage data={data} coverage={coverage} /></div>
    <div className="grid gap-6 xl:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
      <Panel title="Suivi des projets" icon={FolderKanban} to="/projects" label="Mes projets">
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
