import { createFileRoute, Link } from "@tanstack/react-router";
import { metaFor } from "@/features/geography/form-helpers";
import { ReferenceDossier, dossierOptions, referenceAccess } from "@/features/site-reference/reference-ui";
export const Route = createFileRoute("/_authenticated/geography/reference/$id")({
  head: () => metaFor("Dossier de ressources du site", "Identité géographique, séries solaires et météorologiques, calendriers, sources, qualité et préparation photovoltaïque du site."),
  loader: async ({ context, params }) => { await Promise.all([context.queryClient.ensureQueryData(dossierOptions(params.id)), context.queryClient.ensureQueryData(referenceAccess)]); },
  errorComponent: () => <div className="p-8"><h1 className="text-xl font-semibold">Dossier inaccessible</h1><p className="mt-2 text-sm text-muted-foreground">Ce dossier n’existe pas, ou vous n’y avez pas accès. Un dossier de site n’est lisible que par son propriétaire.</p><Link to="/geography/reference" search={{ query: "", launch: false }} className="mt-4 inline-flex min-h-6 items-center text-sm font-medium text-primary hover:underline">Retour à mes dossiers</Link></div>,
  component: () => { const { id } = Route.useParams(); return <ReferenceDossier id={id} />; },
});
