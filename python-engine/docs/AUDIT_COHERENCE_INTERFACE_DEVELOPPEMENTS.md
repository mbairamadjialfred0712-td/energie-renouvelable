# Audit de cohérence entre les développements et l'interface

Date : 8 décembre 2026 · Audit en lecture seule (aucun code, donnée, permission ni publication modifiés).

## 1. État réel du tableau de bord

- Page : `/dashboard` (`src/routes/_authenticated/dashboard.tsx`), alimentée par une seule fonction serveur `getDashboardSummary` (`src/lib/dashboard.functions.ts`), lue avec les droits de l'utilisateur connecté.
- Tables lues : `countries`, `regions`, `departments`, `localities`, `study_sites`, `energy_resources` (+ statut solaire), `energy_demands` (+ équipements), `projects`, `simulations`, `scenarios`, `biomass_reference_observations`.
- Blocs affichés : compteurs territoriaux, ressources par type, demande (mesurée et estimée séparées), projets par statut, carte des localités et sites d'étude.
- Tables **non lues** par le tableau de bord : `site_reference_dossiers` (dossiers de site), `site_weather_datasets` (fiches météo), `provider_requests` (appels PVGIS / NASA / Nominatim), `simulation_results`, `reports`, `population_import_runs`.
- Les indicateurs sont réels (comptage, pas d'estimation), mais ils décrivent l'ancien périmètre : territoires, ressources saisies, demande, projets.
- Une seconde page publique `/decouvrir/tableau-de-bord` ne montre que des données territoriales.

Volumes en base au moment de l'audit (tous comptes confondus) : 247 pays, 358 localités, 2 sites d'étude, **1 dossier de site**, **3 fiches météo**, 3 appels fournisseurs en cache, 49 ressources, 1 projet, 5 simulations terminées, 0 rapport.

## 2. Fonctionnalités réellement développées

| Fonctionnalité | Code | Base | Accès menu | Opérationnelle | Sur le tableau de bord | Testée dans l'app |
|---|---|---|---|---|---|---|
| Recherche d'une localité (Nominatim) | Oui | Cache `provider_requests` | « Rechercher un lieu » | Oui | Non | Oui (Dapaong, Abengourou) |
| Dossier de site énergétique | Oui | `site_reference_dossiers` | Oui, via la recherche | Oui | Non | Oui (création à Dapaong ; création après PROMPT 27 non testée) |
| Récupération PVGIS (TMY) | Oui | Cache + dossier | Dans le dossier | Oui, 8 760 h | Non | Oui |
| Récupération NASA POWER | Oui | Cache + dossier | Dans le dossier | Oui, 8 784 h en 2024 | Non | Oui |
| Normalisation temporelle | Partielle : outils hors ligne seulement | Non | Non | Non raccordée (bloquée volontairement) | Non | Tests isolés uniquement |
| Provenance des données | Oui (dossier, fiches météo) | Oui | Dans les fiches | Oui | Non | Oui |
| Coordonnées / confirmation de position | Oui | Dans le dossier (versions) | Oui | Oui | Carte : sites d'étude seulement, pas les dossiers | Lecture seule |
| Fiches météo par site | Oui | `site_weather_datasets` | Territoires → Météo | Oui, statut « non vérifié » | Non | Oui |
| Ressources énergétiques | Oui | Oui | « Ressources » | Oui | Oui | Oui |
| Projets | Oui | Oui | « Projets » | Oui | Oui | Oui |
| Simulations (PV, éolien, batterie, CSP, biomasse, finance) | Oui | `simulations`, `simulation_results` | « Simulations » | Oui si le moteur Python répond | Nombre seulement | Oui, données de test |
| Rapports | **Non** : page formulaire sans génération | Table vide | « Rapports » | Non | Non | — |

## 3. Fonctionnalités accessibles dans l'interface

Toutes les fonctions du tableau ci-dessus sont dans le menu latéral (`app-shell.tsx`), sauf la normalisation temporelle, qui est volontairement hors de l'application. Le parcours dossier de site → fiche météo → simulation n'existe pas d'un seul tenant : la fiche météo est préparée, mais elle ne se transmet pas automatiquement aux calculs PV.

## 4. Fonctionnalités invisibles ou incomplètement intégrées

1. Dossiers de site, fiches météo et appels fournisseurs : enregistrés mais absents du tableau de bord.
2. La carte du tableau de bord n'affiche pas les points des dossiers de site.
3. Les statuts de validation ne sont résumés que pour les ressources et la demande ; rien sur les fiches météo (non vérifiée / validée) ni sur les simulations (terminée / échouée).
4. Aucune « activité récente » hors des derniers projets.
5. Aucune alerte de données incomplètes (pays sans population, dossier non confirmé, fiche non validée) au tableau de bord ; l'alerte population existe sur une page dédiée.
6. Rapports : menu présent, fonction absente.
7. Le tableau de bord public ne reflète aucune de ces évolutions.

## 5. État de la version publiée

- Publiée le 7 décembre 2026 à 00:51 UTC, version `ff0dc21` (« Fiabiliser la localisation des sites »).
- Une seule modification depuis, générée par la plateforme, sans effet visible.
- **Conclusion : la version publiée contient les derniers développements.** Le décalage ne vient pas d'une publication manquante. Je n'ai pas ouvert le site publié dans un navigateur.

## 6. Causes précises du décalage

1. Les développements récents ont créé de **nouvelles pages et tables** sans jamais modifier le tableau de bord, qui date d'avant la recherche de lieu.
2. Le tableau de bord ne lit aucune des nouvelles tables.
3. Les nouvelles fonctions s'atteignent seulement par « Rechercher un lieu » ou « Territoires → Météo », pas depuis la page d'accueil connectée.
4. Le raccordement météo → calcul est volontairement bloqué, ce qui empêche de montrer un parcours « site → résultat ».
5. La quantité de données réelles est faible (1 dossier, 3 fiches, 1 projet) : même raccordés, les indicateurs resteraient modestes.
6. Les comptages dépendent du compte : chaque utilisateur ne voit que ses dossiers et ressources.

## 7. Proposition d'interface (uniquement avec des données existantes)

```text
┌ En-tête : Rechercher un lieu (champ central) · Nouveau projet ───────┐
├ Bandeau d'alertes : dossiers non confirmés · fiches non validées ·   │
│   pays sans population · simulations échouées                        │
├ Territoires | Sites & dossiers | Données météo | Ressources          │
│   compteurs        (confirmés /      (par source PVGIS/NASA/fichier, │
│                     non confirmés)    non vérifiées / validées)      │
├ Couverture par source : tableau source × statut (pas de score inventé)│
├ Projets & simulations : par statut + moteur, dernière exécution      │
├ Activité récente : dossiers, fiches, simulations, imports (date)     │
└ Carte : localités · sites d'étude · dossiers (légende distincte)     ┘
```

Règles : une case vide affiche « aucune donnée », jamais 0 inventé ; « non vérifié » n'est jamais présenté comme validé ; aucun bloc pour les rapports tant qu'ils ne sont pas générés.

## 8. Plan de correction priorisé

1. **P1** — Lire dossiers, fiches météo et simulations dans `getDashboardSummary` (comptages avec les droits de l'utilisateur) ; ajouter le bloc « Sites & données météo ».
2. **P1** — Champ « Rechercher un lieu » en tête du tableau de bord.
3. **P2** — Bandeau d'alertes de données incomplètes.
4. **P2** — Points des dossiers sur la carte, avec légende distincte.
5. **P2** — Activité récente multi-tables.
6. **P3** — Couverture par source × statut.
7. **P3** — Marquer clairement « Rapports » comme non disponible, ou le développer.
8. **P3** — Mettre à jour le tableau de bord public (données territoriales uniquement).

Aucun moteur de calcul n'est concerné. Chaque étape est à valider avant intervention.
