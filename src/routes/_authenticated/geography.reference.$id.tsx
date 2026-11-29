import { createFileRoute } from "@tanstack/react-router";
import { metaFor } from "@/features/geography/form-helpers";
import { ReferenceDossier, dossierOptions, referenceAccess } from "@/features/site-reference/reference-ui";
export const Route = createFileRoute("/_authenticated/geography/reference/$id")({
  head: () => metaFor("Dossier de ressources du site", "Identité géographique, séries solaires et météorologiques, calendriers, sources, qualité et préparation photovoltaïque du site."),
  loader: async ({ context, params }) => { await Promise.all([context.queryClient.ensureQueryData(dossierOptions(params.id)), context.queryClient.ensureQueryData(referenceAccess)]); },
  component: () => { const { id } = Route.useParams(); return <ReferenceDossier id={id} />; },
});
