import { Link } from "@tanstack/react-router";
import { ShieldCheck, Sun, Wind, Leaf, Zap, MapPin, CloudSun, TriangleAlert, FlaskConical, ArrowRight, ChevronRight, FolderKanban, History, Check, Minus, CalendarDays, Search, FileText } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { ACQUISITION_LABELS } from "@/features/site-reference/site-position";
import type { summarizeStudyPipeline } from "./study-pipeline";

type Pipeline = ReturnType<typeof summarizeStudyPipeline>;
type Icon = typeof MapPin;
const statusLabels: Record<string, string> = { unverified: "Non vérifiée", in_review: "À examiner", validated: "Validée", rejected: "Rejetée", archived: "Archivée", draft: "Brouillon", queued: "En attente", running: "En cours", completed: "Terminée", failed: "Échouée" };
const ok = (value: string | null | undefined): value is string => !!value && Number.isFinite(Date.parse(value));
const date = (value: string | null | undefined) => ok(value) ? new Date(value).toLocaleDateString("fr-FR", { day: "2-digit", month: "short", year: "numeric" }) : "—";
const dateTime = (value: string | null | undefined) => ok(value) ? new Date(value).toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "—";
const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
const deg = (v: number) => Math.abs(v).toLocaleString("fr-FR", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const coords = (lat: number | null, lon: number | null) => lat === null || lon === null ? "Coordonnées non renseignées" : `${deg(lat)}° ${lat >= 0 ? "N" : "S"} ; ${deg(lon)}° ${lon >= 0 ? "E" : "O"}`;
type Target = "/geography/reference" | "/geography/weather" | "/projects" | "/simulations" | "/resources";
const focus = "focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-ring";

function Panel({ title, icon: I, to, label, children }: { title: string; icon: Icon; to: Target; label: string; children: React.ReactNode }) {
  return <section className="h-full min-w-0 rounded-xl border border-border bg-card p-5 shadow-xs"><div className="mb-4 grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3"><h2 className="flex min-w-0 items-center gap-2 font-semibold"><I className="h-4 w-4 shrink-0 text-primary" /><span className="min-w-0">{title}</span></h2><Link to={to} className={`flex min-h-6 items-center gap-1.5 rounded py-1 text-sm font-medium text-primary hover:underline ${focus}`}>{label}<ArrowRight className="h-4 w-4" /></Link></div>{children}</section>;
}
const Empty = ({ children }: { children: React.ReactNode }) => <p className="rounded-md border border-dashed border-border px-4 py-8 text-center text-sm text-muted-foreground">{children}</p>;
const pill = (kind: "ok" | "warn" | "info") => kind === "ok" ? "border-success/30 bg-success/10 text-success-foreground" : kind === "warn" ? "border-warning/40 bg-warning/10 text-warning-foreground" : "border-info/30 bg-info/10 text-info";

/** data undefined = chargement ou erreur : jamais de zéro affiché à la place d’une valeur inconnue. */
export function StudyIndicators({ data, projects, failed, admin = false }: { data: Pipeline | undefined; projects: number | undefined; failed: boolean; admin?: boolean }) {
  // Administrateur : les totaux couvrent tous les comptes (règles d’accès existantes) ; le libellé le dit et rappelle la part personnelle.
  const mine = (n: number | undefined, fallback: string) => admin && data && n !== undefined ? `Tous comptes · dont ${fmt(n)} à vous` : fallback;
  const toValidate = data ? data.pendingWeather + data.toConfirm.length : undefined;
  const cards: { label: string; value: number | undefined; hint: string; link: string; to: Target; icon: Icon; color: string }[] = [
    { label: "Mes sites d’étude", value: data?.dossiers, hint: "Dossier(s) enregistré(s) par vous", link: "Voir mes sites", to: "/geography/reference", icon: MapPin, color: "bg-primary/10 text-primary" },
    { label: admin ? "Fiches météo de la plateforme" : "Mes fiches météo", value: data?.weather, hint: mine(data?.own.weather, "Fiche(s) disponible(s)"), link: "Voir les fiches", to: "/geography/weather", icon: Sun, color: "bg-warning/15 text-warning-foreground" },
    { label: admin ? "Projets de la plateforme" : "Mes projets", value: projects, hint: mine(data?.own.projects, "Projet(s) enregistré(s)"), link: admin ? "Voir les projets" : "Voir mes projets", to: "/projects", icon: FolderKanban, color: "bg-info/10 text-info" },
    { label: admin ? "Simulations de la plateforme" : "Mes simulations", value: data?.executedSimulations, hint: mine(data?.own.executedSimulations, "Exécutée(s), préparées exclues"), link: "Voir simulations", to: "/simulations", icon: FlaskConical, color: "bg-violet/10 text-violet" },
    { label: "À valider", value: toValidate, hint: data ? `${data.pendingWeather} fiche(s) météo · ${data.toConfirm.length} position(s)` : "Données à vérifier", link: "Voir les alertes", to: "/geography/weather", icon: TriangleAlert, color: "bg-destructive/10 text-destructive" },
  ];
  return <div className="mb-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">{cards.map((c) => <Link key={c.label} to={c.to} className={`grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-xl border border-border bg-card p-4 shadow-xs transition-all hover:-translate-y-0.5 hover:border-primary/60 hover:shadow-sm ${focus}`}>
    <span className={`grid h-10 w-10 place-items-center rounded-full ${c.color}`}><c.icon className="h-5 w-5" /></span>
    <div className="min-w-0"><p className="text-sm font-medium">{c.label}</p>
      {c.value === undefined ? (failed ? <p className="mt-1 text-3xl font-semibold text-muted-foreground" aria-label="Valeur indisponible">—</p> : <div className="mt-2 h-8 w-14 animate-pulse rounded bg-muted" role="status" aria-label="Chargement" />) : <p className="mt-1 text-3xl font-semibold tabular-nums">{fmt(c.value)}</p>}
      <p className="mt-1 text-xs text-muted-foreground">{c.hint}</p>
      <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-primary">{c.link}<ArrowRight className="h-4 w-4" /></p></div></Link>)}</div>;
}

/** Vignette : une seule tuile OpenStreetMap centrée sur le point enregistré. */
function Thumb({ lat, lon }: { lat: number | null; lon: number | null }) {
  if (lat === null || lon === null || Math.abs(lat) > 85) return <span className="grid h-20 w-20 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground"><MapPin className="h-5 w-5" /></span>;
  const z = 10, n = 2 ** z, x = ((lon + 180) / 360) * n, r = (lat * Math.PI) / 180, y = ((1 - Math.log(Math.tan(r) + 1 / Math.cos(r)) / Math.PI) / 2) * n;
  const tx = Math.floor(x), ty = Math.floor(y);
  return <span className="relative block h-20 w-20 shrink-0 overflow-hidden rounded-lg border border-border bg-muted" style={{ backgroundImage: `url(https://tile.openstreetmap.org/${z}/${tx}/${ty}.png)`, backgroundSize: "256px 256px", backgroundRepeat: "no-repeat", backgroundPosition: `${40 - (x - tx) * 256}px ${40 - (y - ty) * 256}px` }}><MapPin className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-full fill-primary text-primary-foreground" /></span>;
}

type Coverage = { resourcesByType: Record<string, number>; resourcesValidated: number; resources: number };

function StudyProgress({ data }: { data: Pipeline }) {
  const n = data.dossierProgress.created, w = data.dossierProgress.withWeather, sims = data.simulationsByStatus;
  const prepared = (sims["draft"] ?? 0) + (sims["queued"] ?? 0) + (sims["running"] ?? 0);
  const pct = (v: number) => n > 0 ? ` (${Math.round((v / n) * 100)} %)` : "";
  const C = 2 * Math.PI * 42;
  const rows = [
    { dot: "bg-primary", label: "Dossier créé", value: `${n}${pct(n)}` },
    { dot: "bg-info", label: "Données météo", value: `${w}${pct(w)}` },
    { dot: "bg-success", label: "Position confirmée", value: `${n - data.toConfirm.length}${pct(n - data.toConfirm.length)}` },
    { dot: "bg-warning", label: "Simulation préparée", value: String(prepared) },
    { dot: "bg-violet", label: "Simulation exécutée", value: String(data.executedSimulations) },
    { dot: "bg-muted-foreground/40", label: "Rapport généré", value: "Non disponible" },
  ];
  return <Panel title="État des études" icon={FolderKanban} to="/geography/reference" label="Voir tout">
    <div className="grid items-center gap-5 sm:grid-cols-[auto_minmax(0,1fr)] xl:grid-cols-1 2xl:grid-cols-[auto_minmax(0,1fr)]">
      <div className="relative mx-auto h-36 w-36" role="img" aria-label={`${n} dossier(s), dont ${w} avec données météo`}><svg viewBox="0 0 100 100" className="h-full w-full -rotate-90"><circle cx="50" cy="50" r="42" fill="none" strokeWidth="12" className="stroke-muted" />{n > 0 && <circle cx="50" cy="50" r="42" fill="none" strokeWidth="12" strokeDasharray={`${(w / n) * C} ${C}`} className="stroke-primary" />}</svg><div className="absolute inset-0 grid place-content-center text-center"><span className="text-3xl font-semibold tabular-nums">{n}</span><span className="text-xs text-muted-foreground">Dossier(s)</span></div></div>
      <ul className="space-y-2.5 text-sm">{rows.map((r) => <li key={r.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-2"><span className={`h-2.5 w-2.5 rounded-full ${r.dot}`} /><span className="min-w-0 break-words">{r.label}</span><span className="tabular-nums text-muted-foreground">{r.value}</span></li>)}</ul>
    </div>
    <p className="mt-4 text-xs text-muted-foreground">L’anneau indique la part des dossiers disposant de données météo. Les simulations, rattachées aux projets, sont comptées sans pourcentage.</p>
  </Panel>;
}

function DataCoverage({ data, coverage }: { data: Pipeline; coverage: Coverage }) {
  const n = data.dossiers; const share = (v: number) => n > 0 ? Math.round((v / n) * 100) : null;
  const rows: { icon: Icon; label: string; pct?: number | null; text?: string }[] = [
    { icon: Sun, label: "Solaire (PVGIS)", pct: share(data.dossiersWithPvgis) },
    { icon: CloudSun, label: "Météo (NASA POWER)", pct: share(data.dossiersWithNasa) },
    { icon: Wind, label: "Éolien", text: `${coverage.resourcesByType["wind"] ?? 0} fiche(s)` },
    { icon: Leaf, label: "Biomasse", text: `${coverage.resourcesByType["biomass"] ?? 0} fiche(s)` },
    { icon: Zap, label: "Réseaux électriques", text: "Non intégré" },
  ];
  return <Panel title="Couverture des données" icon={ShieldCheck} to="/resources" label="Détail">
    <ul className="space-y-3.5">{rows.map((r) => <li key={r.label} className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 text-sm"><r.icon className="h-4 w-4 text-primary" /><div className="min-w-0"><p>{r.label}</p>{r.pct !== undefined && <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted"><div className="h-full rounded-full bg-primary" style={{ width: `${r.pct ?? 0}%` }} /></div>}</div><span className="tabular-nums text-muted-foreground">{r.pct !== undefined ? (r.pct === null ? "—" : `${r.pct} %`) : r.text}</span></li>)}</ul>
    <p className="mt-4 text-xs text-muted-foreground">Barres : part de vos dossiers de site ayant récupéré la source. Données de grille modélisées, pas des mesures sur site.</p>
  </Panel>;
}

const activityIcons: Record<string, { icon: Icon; color: string }> = { site: { icon: MapPin, color: "bg-primary/10 text-primary" }, weather: { icon: Sun, color: "bg-warning/15 text-warning-foreground" }, project: { icon: FolderKanban, color: "bg-info/10 text-info" }, simulation: { icon: FlaskConical, color: "bg-violet/10 text-violet" }, report: { icon: FileText, color: "bg-muted text-muted-foreground" }, request: { icon: Search, color: "bg-muted text-muted-foreground" } };

export function StudyOverview({ data, coverage, admin = false }: { data: Pipeline; coverage: Coverage; admin?: boolean }) {
  return <div className="mb-6 space-y-6">
    <div className="grid gap-6 xl:grid-cols-2">
      <Panel title="Mes sites d’étude récents" icon={MapPin} to="/geography/reference" label="Voir tous">
        {!data.recentDossiers.length ? <Empty>Aucun dossier de site. <Link to="/geography/reference" className="font-medium text-primary underline">Recherchez un lieu</Link> pour créer votre première étude.</Empty> :
          <ul className="space-y-3">{data.recentDossiers.map((d) => <li key={d.id}><Link to="/geography/reference/$id" params={{ id: d.id }} aria-label={`Ouvrir le dossier ${d.name}`} className={`grid grid-cols-[auto_minmax(0,1fr)] gap-4 rounded-lg border border-border p-3 transition-colors hover:border-primary/60 hover:bg-muted/40 ${focus}`}>
            <Thumb lat={d.latitude} lon={d.longitude} />
            <div className="min-w-0 gap-3 sm:grid sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
              <div className="min-w-0"><p className="break-words font-semibold">{d.name}</p><p className="text-xs text-muted-foreground">{d.country ?? "Pays non renseigné"}</p><p className="mt-1 text-xs tabular-nums text-muted-foreground">{coords(d.latitude, d.longitude)}</p>
                <div className="mt-2 flex flex-wrap gap-1.5"><Badge variant="outline" className={pill("info")}>{d.acquisition ? ACQUISITION_LABELS[d.acquisition] : "Méthode non documentée"}</Badge><Badge variant="outline" className={pill(d.confirmed ? "ok" : "warn")}>{d.confirmed ? "Confirmé" : "Non confirmé"}</Badge></div></div>
              <div className="mt-2 text-xs text-muted-foreground sm:mt-0 sm:text-right"><p className="flex items-center gap-1.5 font-medium text-foreground sm:justify-end"><CalendarDays className="h-3.5 w-3.5" />{date(d.created_at)}</p><p>Créé le · {d.weatherCount} fiche(s) météo</p></div>
            </div></Link></li>)}</ul>}
        {data.recentDossiers.length > 0 && <p className="mt-3 text-xs text-muted-foreground">Une position non confirmée peut être le centre d’une localité, pas l’emplacement du projet. Fond de carte © contributeurs OpenStreetMap.</p>}
      </Panel>
      <Panel title={admin ? "Données météorologiques récentes · plateforme" : "Données météorologiques récentes"} icon={CloudSun} to="/geography/weather" label="Toutes les fiches">
        {!data.recentWeather.length ? <Empty>Aucune fiche météo. Elles se préparent depuis un dossier de site ou par import.</Empty> :
          <ul className="divide-y divide-border">{data.recentWeather.map((w) => { const src = /pvgis/i.test(w.source ?? "") ? "PVGIS" : /nasa/i.test(w.source ?? "") ? "NASA" : "Autre"; const kind = w.method ? (/tmy/i.test(w.method) ? "Année typique" : "Année réelle / série importée") : "Type non documenté";
            return <li key={w.id}><Link to="/geography/weather/$id" params={{ id: w.id }} aria-label={`Ouvrir la fiche météo ${w.name}`} className={`grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-md py-3 transition-colors hover:bg-muted/40 ${focus}`}>
              <span className={`grid h-9 w-12 place-items-center rounded-md text-[10px] font-bold tracking-wide ${src === "PVGIS" ? "bg-info/10 text-info" : src === "NASA" ? "bg-destructive/10 text-destructive" : "bg-muted text-muted-foreground"}`}>{src}</span>
              <div className="min-w-0"><p className="break-words text-sm font-medium">{w.siteName ?? w.name} — {kind}</p><p className="break-words text-xs text-muted-foreground">Période : {date(w.period_start)} → {date(w.period_end)} · récupérée le {date(w.retrievedAt ?? w.created_at)}</p></div>
              <div className="flex items-center gap-2 text-right"><div><p className={`text-xs font-medium ${w.status === "validated" ? "text-success-foreground" : w.status === "rejected" ? "text-destructive" : "text-warning-foreground"}`}>{w.status === "validated" ? "Validée" : w.status === "rejected" ? "Rejetée" : w.status === "in_review" ? "À examiner" : "Non validée"}</p><p className="text-xs tabular-nums text-muted-foreground">{w.hours == null ? "heures non lues" : `${fmt(w.hours)} h`}</p></div><ChevronRight className="h-4 w-4 text-muted-foreground" /></div></Link></li>; })}</ul>}
        <p className="mt-3 text-xs text-muted-foreground">Seule une fiche validée peut alimenter une simulation PV. Pour les années typiques PVGIS, la méthode horaire reste non validée scientifiquement et le résultat le signale.</p>
      </Panel>
    </div>
    <div className="grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
      <StudyProgress data={data} /><DataCoverage data={data} coverage={coverage} />
      <div className="lg:col-span-2 xl:col-span-1"><Panel title={admin ? "Activité récente · plateforme" : "Activité récente"} icon={History} to="/simulations" label="Toutes">
        {!data.activity.length ? <Empty>Aucune opération enregistrée.</Empty> : <ol className="space-y-3.5">{data.activity.slice(0, 5).map((a) => { const t = activityIcons[a.kind] ?? activityIcons["request"]!; return <li key={`${a.kind}-${a.id}`} className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3"><span className={`grid h-9 w-9 place-items-center rounded-full ${t.color}`}><t.icon className="h-4 w-4" /></span><div className="min-w-0"><p className="text-sm font-medium">{a.label}</p><p className="flex flex-wrap justify-between gap-x-3 text-xs text-muted-foreground"><span className="min-w-0 break-words">{a.name}</span><span className="tabular-nums">{dateTime(a.at)}</span></p></div></li>; })}</ol>}
      </Panel></div>
    </div>
  </div>;
}

export function StudyDetails({ data, admin = false }: { data: Pipeline; admin?: boolean }) {
  return <div className="mb-8 space-y-6">
    <Panel title={admin ? "Simulations récentes · plateforme" : "Simulations récentes"} icon={FlaskConical} to="/simulations" label="Toutes">
      {!data.recentSimulations.length ? <Empty>Aucune simulation enregistrée.</Empty> : <ul className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{data.recentSimulations.map((s) => <li key={s.id}><Link to="/simulations/$id/results" params={{ id: s.id }} aria-label={`Ouvrir la simulation ${s.name}`} className={`flex h-full flex-col gap-3 rounded-lg border border-border p-4 transition-colors hover:border-primary/60 hover:bg-muted/40 ${focus}`}><p className="break-words text-sm font-medium">{s.name}</p><div className="flex flex-wrap items-center gap-2"><Badge variant={s.status === "failed" ? "destructive" : "outline"}>{statusLabels[s.status] ?? s.status}</Badge><span className="text-xs text-muted-foreground">{date(s.updated_at)}</span></div><span className="mt-auto flex items-center gap-1.5 text-sm font-medium text-primary">Ouvrir<ArrowRight className="h-4 w-4" /></span></Link></li>)}</ul>}
    </Panel>
    <Panel title={admin ? "Suivi des projets de la plateforme" : "Suivi de mes projets"} icon={FolderKanban} to="/projects" label={admin ? "Tous les projets" : "Mes projets"}>
      {!data.recentProjects.length ? <Empty>Aucun projet enregistré.</Empty> : <div className="overflow-x-auto"><table className="w-full min-w-[620px] text-sm"><thead><tr className="border-b border-border text-left text-xs text-muted-foreground"><th className="py-2 font-medium">Projet</th><th className="px-2">Géographie</th><th className="px-2">Météo (localité)</th><th className="px-2">Préparée</th><th className="px-2">Exécutée</th><th className="px-2">Rapport</th></tr></thead>
        <tbody>{data.recentProjects.map((p) => <tr key={p.id} className="border-b border-border"><td className="py-3"><Link to="/projects/$id" params={{ id: p.id }} className={`inline-flex min-h-6 items-center rounded font-medium text-primary hover:underline ${focus}`}>{p.name}</Link><p className="text-xs text-muted-foreground">{p.locality ?? "Localité non liée"} · créé le {date(p.created_at)}{admin ? ` · ${p.mine ? "votre compte" : "autre compte"}` : ""}</p></td><td className="px-2">{p.geography ? <Check className="h-4 w-4 text-primary" aria-label="Coordonnées disponibles" /> : <Minus className="h-4 w-4 text-muted-foreground" aria-label="Non renseignée" />}</td><td className="px-2 tabular-nums">{p.weather === null ? "Localité non liée" : p.weather}</td><td className="px-2 tabular-nums">{p.prepared}</td><td className="px-2 tabular-nums">{p.completed}{p.failed ? ` (+${p.failed} échouée)` : ""}</td><td className="px-2 text-muted-foreground">{p.reports ? p.reports : "Génération non disponible"}</td></tr>)}</tbody></table></div>}
    </Panel>
    {data.toConfirm.length > 0 && <section className="rounded-xl border border-warning/40 bg-warning/5 p-4"><h2 className="flex items-center gap-2 text-sm font-semibold"><TriangleAlert className="h-4 w-4 text-warning-foreground" />Positions à confirmer ({data.toConfirm.length})</h2><ul className="mt-2 grid gap-2 md:grid-cols-2">{data.toConfirm.map((d) => <li key={d.id}><Link to="/geography/reference/$id" params={{ id: d.id }} className={`inline-flex min-h-6 items-center rounded text-sm font-medium text-primary hover:underline ${focus}`}>{d.name}</Link><span className="text-xs text-muted-foreground"> — {d.reason}</span></li>)}</ul></section>}
  </div>;
}
