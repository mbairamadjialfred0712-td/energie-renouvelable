import { createFileRoute } from "@tanstack/react-router";
import { metaFor } from "@/features/geography/form-helpers";
import { ReferenceSearch, dossiersOptions, referenceAccess } from "@/features/site-reference/reference-ui";
export const Route = createFileRoute("/_authenticated/geography/reference/")({
  validateSearch: (s: Record<string, unknown>)  : { query?: string; launch?: boolean } => ({ query: typeof s["query"] === "string" ? s["query"] : "", launch: s["launch"] === true || s["launch"] === "true" }),
  head: () => metaFor("Recherche de site énergétique", "Rechercher une localité, choisir un site et récupérer ses ressources solaires PVGIS et NASA POWER avec provenance et qualité."),
  loader: async ({ context }) => { await Promise.all([context.queryClient.ensureQueryData(dossiersOptions), context.queryClient.ensureQueryData(referenceAccess)]); },
  component: ReferenceSearch,
});
