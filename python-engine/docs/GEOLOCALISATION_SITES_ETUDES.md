# GEOLOCALISATION_SITES_ETUDES — PROMPT 27 (06/12/2026)

## 1. État initial (audit avant modification)
- Recherche : référentiel local (localités GeoNames, toujours « centre de localité ») + Nominatim optionnel (ingénieurs/admins). Précision Nominatim = catégorie heuristique (point / centre / approximative), sans rayon d’incertitude.
- Dossier `site_reference_dossiers.geography` (JSON) : coordonnées retenues, coordonnées de recherche, note, `positionConfirmed=true` obligatoire. Aucune trace de la méthode (carte, saisie, GPS) ni de précision connue.
- Préparation météo : RPC atomique créant site + fiche météo `unverified` ; PVGIS non raccordé aux simulations.
- Contrôles existants : bornes WGS84 (zod + contraintes base), dossier lisible par son seul propriétaire (RLS), écriture serveur uniquement.

## 2. Problèmes identifiés
1. Confusion possible entre centre de localité et emplacement réel : la confirmation ne disait pas d’où venait le point.
2. Pas de GPS, pas de marqueur déplaçable, carte chargée sur toute la page (coûteux sur Android).
3. Pas de modification traçable d’une position.
4. Coordonnées des sites d’étude modifiables alors que la météo est figée (constat, non modifié).
5. Liens dossier → site/météo sans contrainte de propriétaire en base (constat, non modifié).
6. Constat à vérifier : la fonction `has_table_privilege` indique des privilèges table pour `anon`/`authenticated` sur les dossiers, alors que la liste des GRANT est vide ; la RLS (lecture propriétaire seul, aucune politique d’écriture) reste la protection effective. Aucune permission modifiée.

## 3. Modifications effectuées
- Types de localisation distincts : position de recherche approximative, sélection sur carte, saisie manuelle, GPS déclaré par l’appareil ; **confirmation séparée** de l’acquisition.
- Chaque position conserve : WGS84, source, méthode, précision (indisponible sauf GPS, alors « déclarée, non vérifiée »), dates de sélection et de confirmation, auteur.
- Carte chargée à la demande, marqueur déplaçable, clic, latitude/longitude visibles ; tout changement retire la confirmation.
- Dossier sans confirmation autorisé (et sans récupération météo si souhaité) avec avertissement ; la préparation météo exige une position confirmée.
- Modification = **nouvelle version** du dossier (parent, racine, numéro), historique affiché ; anciens dossiers, fiches météo et simulations inchangés. Les anciens dossiers sont signalés « méthode non documentée » au lieu d’être réinterprétés.
- Contrat préparatoire `futureStudyGeography` (avertissements, `scientificIntegrationAllowed=false`) ; l’instantané de position est ajouté à la provenance des futures fiches météo. Aucun moteur ni équation modifié, PVGIS non raccordé.

## 4. Fichiers
`src/features/site-reference/site-position.ts`, `position-editor.tsx`, `position-map.tsx`, `contracts.ts`, `reference-ui.tsx`, `src/lib/site-reference.functions.ts`, `src/lib/site-reference.server.ts`, tests `site-position.test.ts`, `site-position-access.test.ts`.

## 5. Tests exécutés
- 45 tests TypeScript du référentiel réussis (dont 25 nouveaux) : coordonnées manquantes/invalides/hors limites, centre de localité approximatif, sélection ≠ confirmation, GPS, modification par nouvelle version, traçabilité, refus d’accès propriétaire, refus météo non confirmée. Build OK.
- Navigateur (compte de Joël) : recherche Abengourou, carte, déplacement du marqueur (confirmation retirée, type « carte »), refus de 91° et d’un champ vide. Aucun dossier enregistré.
- Isolation (lecture seule, comptes autorisés) : Alfred (lecteur, mobile 390 px sans débordement) et un compte de test temporaire n’accèdent pas au dossier Dapaong de Joël ; la création leur est refusée.

## 6. Limites restantes
- Création, modification et relecture réelles d’un dossier **non testées** dans le navigateur (lecture seule décidée par Joël ; pas d’écriture de données).
- Isolation A/B complète (chaque compte avec ses propres dossiers) non démontrée.
- GPS non testé sur un vrai téléphone ; la précision de l’appareil n’est jamais certifiée.
- Pas de contrôle « point dans le pays/la localité » ; le refus d’accès s’affiche comme une erreur générique.

## 7. Recommandations
1. Autoriser une recette d’écriture avec un compte ingénieur de test, puis retirer le droit.
2. Contrôle de cohérence point/pays et alerte de distance au centre.
3. Versionner les coordonnées des sites d’étude comme les dossiers.
4. Vérifier puis, si confirmé, retirer les privilèges inutiles sur les dossiers (décision de Joël requise).
