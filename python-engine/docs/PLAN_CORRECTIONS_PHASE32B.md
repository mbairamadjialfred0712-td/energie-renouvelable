# Plan de corrections — PHASE 32B

## Périmètre et état vérifié le 31 décembre 2026
Le parcours PV météo relit actuellement les coordonnées du site sans comparer la provenance historique. Les parseurs PVGIS et NASA n'exigent pas de coordonnées dans leur réponse ; le cache marque un JSON comme réutilisable avant validation métier. La météo utilise déjà un JSON provenance protégé par le trigger d'immuabilité. Les nouvelles préparations PVGIS y incluent un site_position_snapshot ; les acquisitions NASA depuis Météo et les imports n'ont pas de contrat géographique commun. Les anciennes fiches ne seront pas réécrites.

## Lot A — modifications prévues
- Nouveau contrat pur versionné de provenance météo dans src/features/weather/weather-geography.ts : point du site à acquisition, point demandé, point retourné, source/CRS/date/version, dossier si connu, contrôle explicite.
- site-reference.ts / weather-model.ts : coordonnées PVGIS inputs.location et NASA geometry en ordre GeoJSON longitude/latitude validées, sans toucher aux séries/horloges/équations.
- providers/pvgis.server.ts / nasa.server.ts / provider-cache.server.ts : validation métier avant réutilisation du cache et avant état ok ; payload brut conservé même en cas de refus. Pas de nouveau fournisseur ni politique d'accès.
- site-reference.server.ts / weather.functions.ts : snapshots construits côté serveur depuis les preuves relues sous le compte propriétaire ; vérifier les changements de site entre récupération et sauvegarde. Ne pas faire confiance à une preuve géographique JSON éditée dans le navigateur.
- pv-weather-source.server.ts : comparer site actuel et snapshot historique, bloquer absence/incohérence/écart fournisseur non documenté. Fournir les coordonnées historiques au calcul uniquement après cohérence.
- weather-ui.tsx : afficher la provenance et les blocages compréhensibles. Aucun champ de validation terrain inventé.

## Règles d'acceptation et risques
- Bornes WGS84 strictes ; zéro est une coordonnée valide, null/texte/non fini sont refusés.
- Arrondi de la requête à 4 décimales conservé : c'est la convention de transport existante, pas une précision terrain.
- PVGIS : égalité numérique du point renvoyé au point demandé, aucune tolérance métrique.
- NASA : égalité numérique acceptée ; tout écart (y compris potentiellement grille/arrondi) reste NON VALIDÉ faute de règle d'acceptation spatiale fiable. Pas de seuil inventé ni correction automatique.
- Une météo ancienne sans snapshot exploitable reste intacte mais son nouveau calcul est bloqué, avec demande de nouvelle acquisition. Les résultats déjà sauvegardés restent consultables.
- Un import fichier sans preuve de position de la source reste non validé géographiquement. Le site courant ne prouve pas la position du fichier.
- Aucun changement de schéma nécessaire : provenance JSON existe. Aucun backfill ni migration, aucun changement RLS. Les RPC actuelles restent intactes ; leur transaction conserve les anciennes fiches et un site identique au dossier.
- Le service partagé n'est pas un environnement de test séparé : les tests ne créent aucun dossier, météo ni simulation métier réel.

## Lot B — après résultat du lot A
Diagnostic actuel des relations et sources par lecture, matrice de confiance ; filtrage serveur avant pagination. Ne pas attribuer Togo à Dapaong par le nom. Si la preuve de rattachement manque, afficher la limite et laisser le critère Dapaong/Togo ouvert. Proposer Cotonou sans le créer/importer. Distinguer doublons de sources et homonymes sans fusion.

## Lot C — après résultat du lot B
Décision géographique commune séparant absence, centre, position fournie et preuve terrain ; propagation de la source effective. Préparer métadonnées pour exports sans promettre CSV/PDF non testés. Aucune nouvelle disponibilité scientifique déduite des tests.

## Preuves et arrêt
Tests purs, adapters/cache simulés sans accès externe, relecture PV sous client simulé RLS, comparaison d'empreintes/invariance des snapshots et séries ; régressions existantes. Vérifier affichage navigateur ordinateur/mobile sans lancer de calcul. Les tests RPC en production qui créeraient des données ne sont pas exécutés. Rendre les résultats à validation ; ne pas passer au lot suivant en cas de blocage. Aucun moteur Python modifié, aucune publication, phase 33 en attente.
