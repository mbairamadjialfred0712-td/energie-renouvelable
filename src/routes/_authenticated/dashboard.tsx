import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Search, ShieldCheck, RefreshCw } from "lucide-react";
import { Input } from "@/components/ui/input";
import { StudyOverview, StudyIndicators } from "@/features/dashboard/study-overview";
import { useQuery } from "@tanstack/react-query";
import { getDashboardSummary } from "@/lib/dashboard.functions";
import { WorkspacePage } from "@/components/app/page";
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
    <WorkspacePage eyebrow={d?.displayName ? `Bienvenue, ${d.displayName}` : "Vue d’ensemble"} title="Centre de pilotage énergétique" description={`Suivez vos sites, vos ressources et vos études énergétiques.${last ? ` Dernière opération enregistrée : ${new Date(last).toLocaleDateString("fr-FR")}.` : ""}`} action={<div className="flex flex-wrap justify-end gap-2"><Button asChild variant="outline"><Link to="/projects">Mes projets</Link></Button><Button asChild><Link to="/geography/reference">Nouvelle étude</Link></Button></div>}>
      <section className="mb-6 rounded-lg border border-primary/25 bg-card p-5 shadow-xs sm:p-6" aria-labelledby="dashboard-search-title">
        <h2 id="dashboard-search-title" className="text-lg font-semibold">Rechercher un lieu pour démarrer une étude</h2>
        <form className="mt-4 flex flex-col gap-3 sm:flex-row" onSubmit={(e) => { e.preventDefault(); search(placeQuery); }}>
          <div className="relative flex-1"><Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input id="dashboard-place" aria-label="Rechercher un lieu" className="h-11 pl-9" value={placeQuery} onChange={(e) => setPlaceQuery(e.target.value)} placeholder="Ville, localité ou pays…" /></div>
          <Button className="h-11" type="submit" disabled={placeQuery.trim().length < 2}><Search />Rechercher</Button>
        </form>
        <div className="mt-3 flex flex-wrap items-center gap-2 text-xs text-muted-foreground"><span>Exemples :</span>{["Lomé", "Dapaong", "Abidjan", "Cotonou", "Ouagadougou"].map((c) => <button key={c} type="button" onClick={() => search(c)} className="rounded-full border border-border px-3 py-1 text-foreground transition-colors hover:border-primary hover:text-primary">{c}</button>)}</div>
        <p className="mt-3 text-xs text-muted-foreground">Le résultat d’une recherche est une position approximative : l’emplacement exact du projet se confirme ensuite sur la carte du dossier.</p>
      </section>
      {error && <div className="mb-6 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4" role="alert"><p className="text-sm text-destructive">Les données du tableau de bord n’ont pas pu être chargées. Vérifiez votre connexion.</p><Button size="sm" variant="outline" onClick={() => void refetch()} disabled={isFetching}><RefreshCw />Réessayer</Button></div>}
      <StudyIndicators data={d?.pipeline} projects={d?.projects} failed={!!error} />
      {isLoading && <div className="mb-8 grid gap-6 xl:grid-cols-2" role="status" aria-label="Chargement des dossiers, fiches météo et simulations"><div className="h-56 animate-pulse rounded-lg bg-muted" /><div className="h-56 animate-pulse rounded-lg bg-muted" /></div>}
      {d && <StudyOverview data={d.pipeline} coverage={d} />}
      <h2 className="mb-1 font-semibold">Couverture territoriale</h2><p className="mb-3 text-xs text-muted-foreground">Référentiel partagé et données de ressources, demande et projets.</p>
      <div className="grid gap-px border border-border bg-border sm:grid-cols-3 xl:grid-cols-6">
        <Stat label="Pays" value={v(d?.countries)} /><Stat label="Régions" value={v(d?.regions)} /><Stat label="Départements" value={v(d?.departments)} />
        <Stat label="Localités" value={v(d?.localities)} /><Stat label="Sites d’étude" value={v(d?.sites)} />
        <Stat label="Population géolocalisée" value={v(d?.populationGeolocated)} hint="Somme des populations des localités renseignées — ce n'est pas la population nationale" />
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <section className="border border-border bg-background p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Ressources</h2><Link to="/resources" className="text-sm text-primary">Ouvrir</Link></div>
          <p className="mt-1 text-xs text-muted-foreground">{v(d?.resources)} fiche(s) · {v(d?.resourcesValidated)} validée(s) · {v(d?.localitiesWithResources)} localité(s) couvertes</p>
          <ul className="mt-4 space-y-2 text-sm">
            {(["solar", "wind", "biomass", "waste"] as const).map((t) => <li key={t} className="flex justify-between border-b border-border pb-2"><span>{{ solar: "Solaire", wind: "Éolien", biomass: "Biomasse", waste: "Déchets" }[t]}</span><span className="tabular-nums">{v(d?.resourcesByType[t])}</span></li>)}
          </ul>
        </section>
        <section className="border border-border bg-background p-5">
          <div className="flex items-center justify-between"><h2 className="font-semibold">Demande énergétique</h2><Link to="/demand" className="text-sm text-primary">Ouvrir</Link></div>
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
          <div className="flex items-center justify-between"><h2 className="font-semibold">Projets</h2><Link to="/projects" className="text-sm text-primary">Ouvrir</Link></div>
          <p className="mt-1 text-xs text-muted-foreground">{v(d?.projects)} projet(s) · {v(d?.simulations)} simulation(s) · {v(d?.scenarios)} scénario(s)</p>
          <ul className="mt-4 space-y-2 text-sm">
            {Object.entries(d?.projectsByStatus ?? {}).map(([s, n]) => <li key={s} className="flex justify-between border-b border-border pb-2"><span>{STATUS[s] ?? s}</span><span className="tabular-nums">{n}</span></li>)}
          </ul>
          {d && d.recentProjects.length > 0 && <div className="mt-4 space-y-1 text-sm">{d.recentProjects.map((p: any) => <Link key={p.id} to="/projects/$id" params={{ id: p.id }} className="block truncate text-primary hover:underline">{p.name}</Link>)}</div>}
        </section>
      </div>

      <section className="mt-6 border border-border bg-background p-5">
        <h2 className="font-semibold">Carte des localités et sites</h2>
        <p className="mb-4 text-sm text-muted-foreground">{points.length} point(s) avec coordonnées GPS enregistrées.</p>
        {!isLoading && <TerritoryMap points={points} />}
      </section>
      <aside className="mt-6 grid grid-cols-[auto_minmax(0,1fr)] gap-3 rounded-lg border border-border bg-muted/40 p-4 text-xs leading-5 text-muted-foreground"><ShieldCheck className="h-4 w-4 text-primary" /><p>Les données affichées proviennent de sources documentées. Leur disponibilité ne signifie pas qu’elles ont été validées scientifiquement{d ? ` : ${d.pipeline.pendingWeather} fiche(s) météo et ${d.pipeline.toConfirm.length} position(s) restent à valider` : ""}. Les années typiques PVGIS ne sont pas raccordées aux calculs.</p></aside>
    </WorkspacePage>
  );
}
