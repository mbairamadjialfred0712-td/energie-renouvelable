# Phase 1 — Référentiel automatique de site (PROMPT 25)

Date : 01/12/2026. Démonstration réalisée à Dapaong (Togo).

## Changements effectués
- Page « Rechercher un lieu » (`/geography/reference`) : référentiel local + OpenStreetMap/Nominatim, homonymes signalés, précision affichée (centre de localité ≠ site), correction par saisie ou clic sur carte, confirmation obligatoire avec justification.
- Dossier de site (`/geography/reference/:id`) : identité, coordonnées d’origine et retenues, altitude PVGIS, séries PVGIS et NASA, statut par variable, sources, dates, URL et version d’adaptateur.
- Bouton « Préparer une étude photovoltaïque » : crée le site et une fiche météo **non vérifiée** ; aucun calcul lancé.
- Adaptateurs serveur indépendants (`src/lib/providers/`) ; récupération NASA existante raccordée au même cache.

## Migrations
- 0029 `provider_requests` (journal/cache privé), 0030 dossiers + quotas + `claim_site_provider`, 0031 `prepare_site_reference_weather`, 0032 alertes, altitude nulle, garde Nominatim. Permissions des tables existantes inchangées.

## Contrôles
Rôle ingénieur/administrateur pour tout appel externe ; lecture propriétaire seule ; écritures uniquement côté serveur ; aucune clé côté navigateur.

## État de l’intégration PV
Préparée, **non raccordée** : convention temporelle PVGIS/PVWatts (décalage d’irradiance ~0,12 h à Dapaong) à valider par M. Joël ; paramètres d’installation à saisir.

## Risques ouverts
Isolation multi-comptes non testée avec un second compte ; version publiée non vérifiée ; PVGIS annonce une révision du calcul TMY (23/11/2026) pouvant modifier les mois sélectionnés.
