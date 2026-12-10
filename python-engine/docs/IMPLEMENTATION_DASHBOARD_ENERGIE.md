# Implémentation du centre de pilotage énergétique (PROMPT 28)

Date : 9 décembre 2026. Aucune donnée, permission, migration, moteur ou configuration de production modifiée ; aucune publication.

## 1. Composants modifiés
- Page `/dashboard` : en-tête « Centre de pilotage énergétique », boutons « Nouvelle étude » (recherche de lieu existante) et « Mes projets », recherche de lieu mise en avant (réutilise `/geography/reference`), anciens indicateurs déplacés sous « Couverture territoriale ».
- `StudyIndicators` (nouveau) : 5 cartes cliquables — sites d’étude, fiches météo, projets, simulations exécutées (terminées + échouées), fiches météo à valider.
- `StudyOverview` (refondu) : blocs Sites d’étude, Données météorologiques, État des études, Activité récente, Positions à confirmer, avec états vides.
- `PageHeader` : les boutons passent sous le titre sur téléphone (correction d’affichage partagée).

## 2. Fichiers concernés
`src/routes/_authenticated/dashboard.tsx`, `src/features/dashboard/study-overview.tsx`, `src/features/dashboard/study-pipeline.ts` (+ test), `src/lib/dashboard.functions.ts`, `src/components/app/page.tsx`.

## 3. Données réellement connectées (lecture sous RLS de l’utilisateur)
`site_reference_dossiers` (propriétaire), `site_weather_datasets` (période, source, statut, méthode/date de provenance ; nombre d’heures lu sur les 5 fiches affichées), `simulations` (statut, projet), `projects` (+ coordonnées de la localité), `reports` (comptés comme générés seulement si date et fichier de génération existent), `provider_requests` (propriétaire, réussies). Tables territoriales inchangées.

## 4. Fonctionnalités accessibles
Ouverture de chaque dossier, fiche météo, projet ; liens vers listes sites, météo, projets, simulations.
Règles : une fiche météo n’est jamais comptée comme simulation ; « non vérifiée » affichée « non validée scientifiquement » ; type « Année typique » seulement si la provenance mentionne TMY, sinon « Année réelle / série importée » ou « Type non documenté » ; météo d’un projet = fiches de la même localité (approximation signalée par la colonne) ; rapport « Génération non disponible ». L’activité récente est reconstituée depuis les dates enregistrées (aucune table d’activité dédiée).

## 5. Tests exécutés
- 13 tests du tableau de bord réussis (dont un nouveau : jalons de projet, météo ≠ simulation, brouillon ≠ rapport, ordre d’activité). Contrôle de types sans erreur.
- Navigateur, compte de Joël : 1 site, 3 fiches météo, 1 projet, 5 simulations exécutées, 1 fiche à valider, 1 position à confirmer ; bouton « Nouvelle étude » vérifié ; aucun débordement à 1280, 820 et 390 px.

## 6. Problèmes restants
- Isolation entre deux comptes ordinaires non retestée pour les nouvelles lectures (elles reposent sur la RLS existante et le filtre propriétaire).
- Les deux fiches QA synthétiques ne documentent pas leur méthode : type affiché « non documenté ».
- Le dossier Dapaong reste « position à confirmer » (ancien format).
- Génération de rapports et raccordement PVGIS → PV toujours absents (volontaire).
- Carte : les dossiers de site n’y figurent pas encore. Version publiée non mise à jour.
