import { Link, Outlet, useLocation, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Battery, LayoutDashboard, Map, Sun, Activity, FlaskConical, Layers3, LineChart, FolderKanban, Upload, FileText, Settings, LogOut, Menu, X, Database, Search, Users } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import logoAsset from "@/assets/energie-renouvelable-logo.png.asset.json";
import { Button } from "@/components/ui/button";
import { getTechnicalSettings } from "@/lib/technical-settings.functions";
import { ContextNavigation } from "./context-navigation";

const nav = [
  { label: "Tableau de bord", to: "/dashboard", icon: LayoutDashboard },
  { label: "Rechercher un lieu", to: "/geography/reference", icon: Search },
  { label: "Territoires", to: "/geography", icon: Map },
  { label: "Ressources", to: "/resources", icon: Sun },
  { label: "Demande énergétique", to: "/demand", icon: Activity },
  { label: "Technologies", to: "/technologies", icon: Database },
  { label: "Stockage par batteries", to: "/technologies/storage", icon: Battery },
  { label: "Simulations", to: "/simulations", icon: FlaskConical },
  { label: "Systèmes hybrides", to: "/scenarios", icon: Layers3 },
  { label: "Analyse financière", to: "/finance", icon: LineChart },
  { label: "Projets", to: "/projects", icon: FolderKanban },
  { label: "Importations", to: "/imports", icon: Upload },
  { label: "Rapports", to: "/reports", icon: FileText },
  { label: "Paramètres", to: "/settings", icon: Settings },
] as const;

export function AppShell() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const pathname = useLocation({ select: (l) => l.pathname });
  // Une seule entrée active : la plus précise qui correspond à la page ouverte.
  const current = [...nav, { to: "/testers" }].filter((n) => pathname === n.to || pathname.startsWith(`${n.to}/`)).sort((a, b) => b.to.length - a.to.length)[0]?.to;
  const queryClient = useQueryClient();
  const me = useQuery({ queryKey: ["session-email"], queryFn: async () => { const user = (await supabase.auth.getUser()).data.user; if (!user) return null; const { data } = await supabase.from("profiles").select("display_name").eq("id", user.id).maybeSingle(); return data?.display_name?.trim() || user.email || null; } });
  const access = useQuery({ queryKey: ["technical-settings"], queryFn: () => getTechnicalSettings() });
  const signOut = async () => { await queryClient.cancelQueries(); queryClient.clear(); await supabase.auth.signOut(); navigate({ to: "/login", replace: true }); };
  return <div className="min-h-screen bg-workspace lg:grid lg:grid-cols-[260px_minmax(0,1fr)]">
    <header className="sticky top-0 z-30 grid h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 border-b border-border bg-background px-4 lg:hidden">
      <Button size="icon" variant="ghost" aria-label="Ouvrir la navigation" onClick={() => setOpen(true)}><Menu /></Button>
      <img src={logoAsset.url} alt="Énergie Renouvelable" className="h-10 w-auto max-w-44 object-contain" />
      <span className="h-2 w-2 rounded-full bg-status-ready" title="Services opérationnels" />
    </header>
    {open && <button className="fixed inset-0 z-40 bg-overlay lg:hidden" aria-label="Fermer la navigation" onClick={() => setOpen(false)} />}
    <aside className={`fixed inset-y-0 left-0 z-50 flex w-[280px] flex-col border-r border-sidebar-border bg-sidebar transition-transform lg:sticky lg:top-0 lg:h-screen lg:w-auto ${open ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}`}>
      <div className="grid h-20 grid-cols-[minmax(0,1fr)_auto] items-center gap-2 border-b border-sidebar-border px-5">
        <img src={logoAsset.url} alt="Énergie Renouvelable" className="h-14 w-full object-contain object-left" />
        <Button size="icon" variant="ghost" className="lg:hidden" aria-label="Fermer" onClick={() => setOpen(false)}><X /></Button>
      </div>
      <div className="px-5 pb-2 pt-5 text-[11px] font-semibold uppercase tracking-[0.16em] text-sidebar-muted">Espace d’étude</div>
      <nav className="flex-1 space-y-1 overflow-y-auto px-3 pb-5">
        {nav.map(({ label, to, icon: Icon }) => <Link key={to} to={to} onClick={() => setOpen(false)} aria-current={current === to ? "page" : undefined} className={`flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-sidebar-accent ${current === to ? "bg-primary/10 font-semibold text-primary shadow-[inset_-3px_0_0_var(--primary)]" : "text-sidebar-foreground"}`}><Icon className="h-[18px] w-[18px] shrink-0" /><span className="min-w-0 truncate">{label}</span></Link>)}
        {access.data?.isAdmin && <Link to="/testers" onClick={() => setOpen(false)} aria-current={current === "/testers" ? "page" : undefined} className={`flex h-10 items-center gap-3 rounded-md px-3 text-sm font-medium transition-colors hover:bg-sidebar-accent ${current === "/testers" ? "bg-primary/10 font-semibold text-primary shadow-[inset_-3px_0_0_var(--primary)]" : "text-sidebar-foreground"}`}><Users className="h-[18px] w-[18px] shrink-0" />Accès des testeurs</Link>}
      </nav>
      <div className="border-t border-sidebar-border p-3">{me.data && <div className="mb-2 grid grid-cols-[auto_minmax(0,1fr)] items-center gap-3 rounded-md px-3 py-2"><span className="grid h-8 w-8 place-items-center rounded-full bg-primary/10 text-xs font-semibold uppercase text-primary">{me.data.split(/\s+/).slice(0, 2).map((w) => w.slice(0, 1)).join("")}</span><span className="min-w-0"><span className="block truncate text-sm font-medium text-sidebar-foreground">{me.data}</span><span className="block text-xs text-muted-foreground">{access.data?.isAdmin ? "Administrateur" : "Compte connecté"}</span></span></div>}<Button variant="ghost" className="w-full justify-start" onClick={signOut}><LogOut />Se déconnecter</Button></div>
    </aside>
    <main className="min-w-0"><ContextNavigation /><Outlet /></main>
  </div>;
}
