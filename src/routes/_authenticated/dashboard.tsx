import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ShieldCheck, RefreshCw, MapPin, FolderKanban, Plus, Clock, ArrowRight } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StudyOverview, StudyIndicators, StudyDetails } from "@/features/dashboard/study-overview";
import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "@/lib/dashboard.functions";
import { Button } from "@/components/ui/button";
import { TerritoryMap, type MapPoint } from "@/features/geography/territory-map";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Tableau de bord énergétique — Énergie Renouvelable" }, { name: "description", content: "Ressources, demande et projets alimentés par le référentiel Territoires." }, { property: "og:title", content: "Tableau de bord énergétique — Énergie Renouvelable" }, { property: "og:description", content: "Vue d’ensemble factuelle des ressources, de la demande et des projets." }, { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary" }] }),
  component: Dashboard,
});

const fmt = (n: number) => new Intl.NumberFormat("fr-FR").format(n);
const STATUS: Record<string, string> = { draft: "Brouillon", preliminary_study: "Étude préliminaire", feasibility: "Faisabilité", design: "Conception", financing: "Financement", procurement: "Approvisionnement", implementation: "Réalisation", completed: "Terminé" };
const STATUS_LABELS: Record<string, string> = { unverified: "Non vérifié", in_review: "À examiner", validated: "Validé", rejected: "Rejeté", archived: "Archivé" };

export function Stat({ label, value, hint }: { label: string; value: string | number; hint?: string }) {
  return <div className="bg-background p-5"><p className="text-sm text-muted-foreground">{label}</p><p className="mt-3 text-3xl font-semibold tabular-nums">{value}</p>{hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}</div>;
}

function Dashboard() {
  const [placeQuery, setPlaceQuery] = useState("");
  const navigate = useNavigate();
  const { data: d, isLoading, error, refetch, isFetching } = useQuery({ queryKey: ["dashboard-summary"], queryFn: () => getDashboardSummary() });
  const v = (n: number | undefined) => (isLoading ? "…" : error ? "—" : fmt(n ?? 0));
  const points: MapPoint[] = [
    ...(d?.localityPoints ?? []).map((p) => ({ ...p, kind: "locality" as const })),
    ...(d?.sitePoints ?? []).map((p) => ({ ...p, kind: "site" as const, detail: p.site_type })),
  ];
  const search = (q: string) => { if (q.trim().length >= 2) void navigate({ to: "/geography/reference", search: { query: q.trim(), launch: true } }); };
  const last = d?.pipeline.lastActivity;
  return (
    <div className="min-h-screen">
      <header className="grid gap-4 border-b border-border bg-background px-5 py-6 sm:px-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:px-10">
        <div className="min-w-0">
          <p className="text-base font-semibold text-primary">{d?.displayName ? `Bonjour, ${d.displayName} 👋` : "Bonjour 👋"}</p>
          <h1 className="mt-1 break-words text-2xl font-semibold text-foreground sm:text-3xl">Centre de pilotage énergétique</h1>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">Suivez vos sites, vos ressources et vos études énergétiques.</p>
        </div>
        <div className="flex flex-col gap-3 lg:items-end">
          <div className="flex flex-wrap gap-2"><Button asChild variant="outline"><Link to="/projects"><FolderKanban />{d?.isAdmin ? "Projets" : "Mes projets"}</Link></Button><Button asChild><Link to="/geography/reference"><Plus />Nouvelle étude</Link></Button></div>
          {last && <p className="flex w-fit items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs text-muted-foreground"><Clock className="h-3.5 w-3.5" />{d?.isAdmin ? "Dernière activité de la plateforme : " : "Dernière mise à jour : "}{new Date(last).toLocaleString("fr-FR", { day: "2-digit", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</p>}
        </div>
      </header>
      <div className="p-5 sm:p-8 lg:p-10">
      <section className="mb-6 rounded-xl border border-primary/30 bg-primary/5 p-5 shadow-xs" aria-labelledby="dashboard-search-title">
        <h2 id="dashboard-search-title" className="flex items-center gap-2 font-semibold"><MapPin className="h-4 w-4 shrink-0 text-primary" />Rechercher un lieu pour démarrer une étude</h2>
        <form className="mt-3 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); search(placeQuery); }}>
          <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="dashboard-place" aria-label="Rechercher un lieu" className="h-11 bg-background pl-9" value={placeQuery} onChange={(e) => setPlaceQuery(e.target.value)} placeholder="Ville, localité ou pays…" /></div>
          <Button className="h-11 px-6" type="submit" disabled={placeQuery.trim().length < 2}><Search />Rechercher</Button>
        </form>
        <p className="mt-3 flex flex-wrap items-center gap-x-1.5 gap-y-1 text-xs text-muted-foreground"><span>Exemple :</span>{["Lomé", "Dapaong", "Korhogo", "Cotonou"].map((c, i, all) => <span key={c}><button type="button" onClick={() => search(c)} className="inline-flex min-h-6 items-center rounded px-0.5 text-foreground underline-offset-2 hover:text-primary hover:underline">{c}</button>{i < all.length - 1 ? "," : ", etc."}</span>)}<span className="basis-full sm:basis-auto">La position trouvée est approximative et se confirme dans le dossier.</span></p>
      </section>
      {error && <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4" role="alert"><p className="text-sm text-destructive">Les données du tableau de bord n’ont pas pu être chargées. Vérifiez votre connexion.</p><Button size="sm" variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw />Réessayer</Button></div>}
      {d?.isAdmin && <p className="mb-4 rounded-lg border border-info/30 bg-info/5 px-4 py-2.5 text-sm text-foreground" role="note">Vue administrateur : les projets, fiches météo et simulations affichés sont ceux de tous les comptes de la plateforme. Les dossiers de site restent uniquement les vôtres.</p>}
      <StudyIndicators data={d?.pipeline} projects={d?.projects} failed={!!error} admin={d?.isAdmin ?? false} />
      {isLoading && <div className="mb-8 grid gap-6 xl:grid-cols-2" role="status" aria-label="Chargement des dossiers, fiches météo et simulations"><div className="h-56 animate-pulse rounded-lg bg-muted" /><div className="h-56 animate-pulse rounded-lg bg-muted" /></div>}
      {d && <StudyOverview data={d.pipeline} coverage={d} admin={d.isAdmin} />}
      <aside className="mb-8 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-xl border border-primary/25 bg-primary/5 px-4 py-3 text-sm text-muted-foreground sm:grid-cols-[auto_minmax(0,1fr)_auto]"><ShieldCheck className="h-4 w-4 text-primary" /><p>Les données affichées proviennent de sources documentées. Leur disponibilité ne signifie pas qu’elles sont validées scientifiquement{d ? ` : ${d.pipeline.pendingWeather} fiche(s) météo et ${d.pipeline.toConfirm.length} position(s) restent à valider` : ""}.</p><Link to="/geography/weather" className="col-start-2 flex min-h-6 items-center gap-1.5 font-medium text-primary hover:underline sm:col-start-3">En savoir plus<ArrowRight className="h-4 w-4" /></Link></aside>
      {d && <StudyDetails data={d.pipeline} admin={d.isAdmin} />}
      <h2 className="mb-1 font-semibold">Couverture territoriale</h2><p className="mb-3 text-xs text-muted-foreground">Référentiel partagé et données de ressources, demande et projets.</p>
      <div className="grid gap-px border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
        <Stat label="Pays" value={v(d?.countries)} /><Stat label="Régions" value={v(d?.regions)} /><Stat label="Départements" value={v(d?.departments)} />
        <Stat label="Localités" value={v(d?.localities)} /><Stat label="Sites du référentiel" value={v(d?.sites)} hint="Sites enregistrés dans Territoires — distincts de vos dossiers de site" />
        <Stat label="Population géolocalisée" value={v(d?.populationGeolocated)} hint="Somme des populations des localités renseignées — ce n'est pas la population nationale" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="border border-border bg-background p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Ressources</h2><Link to="/resources" className="inline-flex min-h-6 items-center rounded px-1 text-sm text-primary hover:underline">Ouvrir</Link></div>
          <p className="mt-1 text-xs text-muted-foreground">{v(d?.resources)} fiche(s) · {v(d?.resourcesValidated)} validée(s) · {v(d?.localitiesWithResources)} localité(s) couvertes</p>
          <ul className="mt-4 space-y-2 text-sm">
            {(["solar", "wind", "biomass", "waste"] as const).map((t) => <li key={t} className="flex justify-between border-b border-border pb-2"><span>{{ solar: "Solaire", wind: "Éolien", biomass: "Biomasse", waste: "Déchets" }[t]}</span><span className="tabular-nums">{v(d?.resourcesByType[t])}</span></li>)}
          </ul>
        </section>
        <section className="border border-border bg-background p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Demande énergétique</h2><Link to="/demand" className="inline-flex min-h-6 items-center rounded px-1 text-sm text-primary hover:underline">Ouvrir</Link></div>
          <p className="mt-1 text-xs text-muted-foreground">{v(d?.demands)} enregistrement(s) de demande</p>
          {d && Object.keys(d.demandByStatus).length > 0 && (
            <p className="mt-1 text-xs text-muted-foreground">{Object.entries(d.demandByStatus).map(([s, n]) => `${STATUS_LABELS[s] ?? s} : ${n}`).join(" · ")}</p>
          )}
          {d && Object.keys(d.demandBySector).length === 0 ? <p className="mt-4 text-sm text-muted-foreground">Aucune demande enregistrée.</p> : (
            <ul className="mt-4 space-y-2 text-sm">
              {Object.entries(d?.demandBySector ?? {}).map(([s, x]) => (
                <li key={s} className="border-b border-border pb-2">
                  <div className="flex justify-between"><span>{s}</span><span className="text-muted-foreground tabular-nums">{x.count} demande(s)</span></div>
                  <div className="mt-1 flex justify-between text-xs">
                    <span className="text-muted-foreground">Mesuré{x.measuredSkipped ? ` (${x.measuredSkipped} exclu : mesures incohérentes)` : ""}{x.measuredOutOfPeriod ? ` (${x.measuredOutOfPeriod} exclu : hors période de référence)` : ""}</span>
                    <span className="tabular-nums">{x.withMeasured ? `${fmt(Math.round(x.measuredKwh))} kWh (${x.withMeasured}/${x.count})` : "—"}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Estimé (inventaire, mois de 30 j)</span>
                    <span className="tabular-nums">{x.withEstimate ? `${fmt(Math.round(x.estimatedMonthlyKwh))} kWh/mois (${x.withEstimate}/${x.count})` : "—"}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-3 text-xs text-muted-foreground">Valeurs mesurées issues des relevés enregistrés ; valeurs estimées calculées depuis l’inventaire d’équipements. Les deux ne sont jamais confondues ni additionnées.</p>
        </section>
        <section className="border border-border bg-background p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Projets</h2><Link to="/projects" className="inline-flex min-h-6 items-center rounded px-1 text-sm text-primary hover:underline">Ouvrir</Link></div>
          <p className="mt-1 text-xs text-muted-foreground">{v(d?.projects)} projet(s) · {v(d?.simulations)} simulation(s) · {v(d?.scenarios)} scénario(s)</p>
          <ul className="mt-4 space-y-2 text-sm">
            {Object.entries(d?.projectsByStatus ?? {}).map(([s, n]) => <li key={s} className="flex justify-between border-b border-border pb-2"><span>{STATUS[s] ?? s}</span><span className="tabular-nums">{n}</span></li>)}
          </ul>
          {d && d.recentProjects.length > 0 && <div className="mt-4 space-y-1 text-sm">{d.recentProjects.map((p: any) => <Link key={p.id} to="/projects/$id" params={{ id: p.id }} className="block min-h-6 truncate py-0.5 text-primary hover:underline">{p.name}</Link>)}</div>}
        </section>
      </div>

      <section className="mt-6 border border-border bg-background p-5">
        <h2 className="font-semibold">Carte des localités et sites</h2>
        <p className="mb-4 text-sm text-muted-foreground">{points.length} point(s) avec coordonnées GPS enregistrées.</p>
        {!isLoading && <TerritoryMap points={points} />}
      </section>
      </div>
    </div>
  );
}
