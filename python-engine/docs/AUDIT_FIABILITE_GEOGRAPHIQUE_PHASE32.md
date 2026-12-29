# Audit de fiabilité géographique — PHASE 32

Audit réalisé les 28–29 décembre 2026 (UTC). Application ENERGIE RENOUVELABLE. Rapport soumis à validation de Joël avant toute PHASE 33.

## Synthèse exécutive

**La chaîne géographique est traçable en partie, mais ne constitue pas une validation de l’emplacement réel d’une installation.** Les contrôles latitude/longitude, la distinction acquisition/confirmation et les versions de dossiers constituent des bases fiables. Les rattachements administratifs incomplets, l’absence de comparaison systématique des coordonnées fournisseur et la lecture des coordonnées actuelles d’un site pour une météo historique empêchent une garantie scientifique générale.

Aucune correction exécutée. Aucune donnée, coordonnée, intégration, permission, rôle, règle RLS ou moteur modifié. Aucun dossier créé, aucun fournisseur appelé pour récupérer de nouvelles données métier, aucune simulation lancée, aucune migration ni publication. Seuls le rapport et la feuille de route sont enregistrés. Les lectures de documentation publique sont distinctes des récupérations métier.

Preuves : code actuel, lectures ciblées de Lovable Cloud, six parcours de recherche locale en navigateur de contrôle et lecture du dossier Dapaong, 56 tests existants TypeScript réussis sur six fichiers. Les résultats des tests sont des régressions logicielles, pas une certification SIG ou scientifique. Les moteurs Python n’ont pas été exécutés ; leur comportement géographique est évalué par lecture du code. Le site publié et le navigateur personnel de Joël : **NON VÉRIFIÉS** dans cette phase.

## 1. Architecture géographique existante

- Référentiel : `countries → regions → departments → localities`, puis `study_sites.locality_id`. Pays et région d’une localité sont obtenus via les relations administratives, pas via une localisation spatiale dans un polygone.
- Recherche : `searchSitePlaces`, `localPlaces`, et, si activée et autorisée, l’adaptateur Nominatim. Le client propose un pays ; une recherche lancée depuis le dashboard peut utiliser « Tous les pays ».
- Dossier : `site_reference_dossiers.geography`, JSON contenant lieu initial, coordonnées retenues, coordonnées originales, source et, pour les nouvelles versions, objet `position` versionné.
- Acquisition : `place_reference`, `map_selected`, `manual`, `gps`. Confirmation utilisateur distincte de la précision terrain.
- Fournisseurs : `provider_requests` conserve paramètres, URL, payload brut, date et version d’adaptateur. La récupération crée des journaux/cache : elle n’est donc pas utilisée pendant cet audit en lecture seule.
- Préparation : `referenceWeather` et RPC `prepare_site_reference_weather[_nullable]` créent un site et une météo non vérifiée ; les données météo sont immuables sauf statut/notes.
- Calcul : serveur `engine.functions` → adaptateur météo → requête sauvegardée → service Python. Les dossiers et sites ne sont pas un référentiel géographique unique partagé par tous les parcours.

## 2. Sources réellement utilisées

| Source | Preuve actuelle | Nature et limite |
|---|---|---|
| GeoNames | `localities.data_source` des cas Abidjan, Lomé, Korhogo et Dapaong | Référentiel importé, pas relevé d’installation ; précision terrain non fournie |
| OpenStreetMap / Nominatim | Adaptateur `providers/geocoding.server.ts`, réponses Dapaong enregistrées | Résolution par nom/adresse ; classes point/centre/approximatif, pas précision métrique certifiée |
| Carte OpenStreetMap | `PositionMap`, `TerritoryMap` et carte Dapaong visible | Fond de sélection/visualisation, pas mesure topographique |
| Géolocalisation appareil | `PositionEditor.getCurrentPosition` | Latitude/longitude, accuracy et date appareil ; origine GPS/réseau non garantie, précision déclarée non vérifiée |
| PVGIS 5.3 TMY | Requête Dapaong enregistrée ; SARAH3 et ERA5, période 2005–2023 | Satellite/réanalyse, année type ; altitude modélisée 347 m, pas altitude terrain |
| NASA POWER hourly UTC | Requête Dapaong enregistrée sur 2024 | Données de grille ; point demandé et géométrie retournée distincts |

La documentation NASA précise des résolutions de 0,5 × 0,625 degré pour la météorologie et 1 × 1 degré pour les paramètres solaires ; un nombre élevé de décimales dans une requête ne rend pas ces données locales au mètre. [1](https://power.larc.nasa.gov/docs/tutorials/service-data-request/api/)

Le JRC décrit les jeux SARAH3 et ERA5/ERA5-Land de PVGIS 5.3 ainsi que son modèle numérique d’élévation ; les résolutions métriques exactes des grilles d’irradiance ne sont pas déclarées vérifiées dans cet audit. [2](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5_en)

## 3. Flux des coordonnées

```text
Nom + pays facultatif
  ├─ localities → coordonnées + pays/région par relations
  └─ Nominatim → lat/lon + address → payload enregistré
                   ↓ sélection identifiée et relue serveur
Lieu initial (originalLatitude/originalLongitude)
                   ↓ centre conservé / carte / saisie / appareil
Position retenue (EPSG:4326, acquisition, confirmation, précision)
                   ↓ dossier et versions successeurs
PVGIS/NASA ← latitude/longitude retenues arrondies à 4 décimales
                   ↓ payload et paramètres sauvegardés
Météo préparée + site + provenance
                   ↓ validation météo et autres prérequis
PV ← coordonnées ACTUELLES de study_sites + séries météo enregistrées
                   ↓ requête et source_snapshot sauvegardés
Python PVWatts v8 → résultats
```

Révision de dossier : INSERT successeur avec parent/root/revision, sans copie des liens météo/fournisseur précédents. Cela conserve les études anciennes ; seule la construction et les tests logiciels ont été vérifiés, aucune révision réelle créée pendant l’audit.

NASA depuis la page Météo utilise directement les coordonnées de `study_sites`, indépendamment du dossier versionné. Les imports CSV/XLSX météo n’imposent pas un point géographique source distinct. Le parcours CSV PV accepte des coordonnées déclarées indépendamment d’un dossier.

## 4. Résultats des vérifications

| Contrôle | Résultat / preuve | Conclusion |
|---|---|---|
| Latitude/longitude numériques | Zod, bornes ±90/±180, contraintes DB localités/sites ; Python PV exige nombres finis, unités ° et bornes | Fiable pour la validité numérique, pas l’exactitude physique |
| Valeurs nulles | 358 localités : 0 paire incomplète, 0 hors bornes ; sites QA A/B sans coordonnées | Absence distincte de zéro ; données QA non localisées |
| Champ vide | `draftPoint` ne transforme pas un champ vide en zéro ; test existant réussi | Fiable sur l’éditeur de position |
| Ordre | Champs nommés latitude/longitude ; Leaflet `[lat,lon]` ; NASA brut GeoJSON `[lon,lat,alt]` | Ordre cohérent aux interfaces lues ; inversion plausible dans les bornes non détectée |
| CRS | `positionSchema.crs = EPSG:4326`, champs WGS84 ; pas conversion automatique | Explicite sur nouvelles positions, pas champ CRS universel sur toutes les tables/imports |
| Décimales | Dossier Dapaong 7 décimales ; requêtes fournisseurs 4 ; cartes/libellés 5–6 | Arrondi de transport/affichage, aucune précision terrain prouvée |
| Administration | 276/358 localités sans département ; cas Dapaong/Lomé/Abidjan sans pays par relations | Association pays/région incomplète |
| Homonymes | Deux Dapaong marqués Homonyme dans l’interface ; détection par nom normalisé | Doublon de sources confondu avec homonyme ; pas validation spatiale ni fusion |
| Filtre pays | Dapaong présent sans filtre, absent avec TG | Défaut reproduit : relation pays absente et filtrage après limitation à 30 |
| Dossier réel | Un dossier Dapaong, ancienne confirmation sans objet `position` ; avertissements visibles | Acquisition et précision anciennes non documentées |
| Météo PVGIS réelle | Fiche Dapaong unverified ; aucun snapshot position/avertissements géographiques dans sa provenance historique | Non utilisable actuellement pour lancer PV ; preuve géographique historique incomplète |
| Fournisseurs | Paramètres et payload conservés mais coordonnées retournées non comparées dans les parseurs | Traçabilité brute disponible, cohérence spatiale non garantie |
| Moteur PV | Relecture serveur remplace les coordonnées navigateur par celles du site météo ; tests réussis | Protection contre substitution client, pas contre dérive historique du site |
| Historique | Parent/root/revision et anciennes positions séparées ; affichage limité à 100 versions + racine | Compatible avec traçabilité, pas historique exhaustif garanti à grande échelle |

## 5. Anomalies et risques identifiés

### G01 — Rattachement administratif incomplet (P1)

Les requêtes confirment 276 localités sans département. Dapaong, Lomé et Abidjan n’ont aucun pays/région via les relations. Le filtre Togo exclut Dapaong malgré ses coordonnées et son nom. `localPlaces` filtre le pays après une recherche limitée à 30 résultats. Risque de faux « lieu absent » et d’ambiguïté administrative. Ne pas attribuer automatiquement un pays à partir du seul nom.

### G02 — Coordonnées météo historiques non verrouillées à celles du calcul (P1)

`readPvWeather` relit latitude/longitude du site actuel. `preparePvWeather` les transmet à Python sans comparaison avec le snapshot de position, les paramètres fournisseur ou la réponse brute. `guard_site_weather` protège la météo mais ne gèle pas les coordonnées de `study_sites`. Une modification du site peut donc changer la géométrie du calcul sans changer ses séries météo. **Risque démontré par le chemin de code ; aucune dérive réelle constatée ni mutation effectuée.**

### G03 — Géographie non portée comme critère de disponibilité scientifique (P1)

Les nouvelles positions séparent confirmation et précision ; la préparation refuse une nouvelle position non confirmée. Cependant un centre confirmé reste admissible à la préparation, et le parcours PV météo exige validation météo et convention horaire, pas une classification géographique vérifiable. L’ancien dossier Dapaong n’a pas de `position` : `referenceWeather` ne refuse explicitement que les objets présents et non confirmés. La RPC vérifie le champ historique `positionConfirmed`. La confirmation n’est jamais une preuve de terrain.

### G04 — Réponse fournisseur non contrôlée spatialement (P1)

PVGIS : `parsePvgisTmy` conserve altitude/décalage temporel mais ne valide pas latitude/longitude de `inputs.location`. NASA : `parseNasaWeather` valide temps/unités/variables mais ignore `geometry`. Pas de comparaison demandé/retourné/site, même avec payload brut disponible. Une tolérance doit dépendre du fournisseur, et ne doit pas assimiler l’arrondi ou la grille à une erreur terrain.

### G05 — Métadonnées de position partiellement perdues (P2)

Le nouvel instantané JSON peut conserver source acquisition, précision appareil et dates. La RPC crée `study_sites.data_source` depuis `geography.source` (source de recherche), même si la position a été saisie ou prise sur carte/GPS ; la source effective reste dans le JSON, pas dans tous les consommateurs. Les météos NASA et imports ont une provenance libre sans contrat position systématique.

### G06 — Administration Nominatim non validée (P2)

Le payload Dapaong comporte `county: Préfecture de Kpendjal`, `state: Région des Savanes`, `country: Togo`. L’adaptateur utilise country/state mais ne vérifie ni n’associe county à un département interne. La justesse de cette préfecture retournée est **NON VÉRIFIÉE** ; aucune affirmation de rattachement officiel n’en découle.

### G07 — Homonymie et précision non métriques (P2)

`nominatimPrecision` classe par type de lieu, pas par rayon d’incertitude ; un bâtiment classé point n’est pas un relevé exact. `markHomonyms` ne distingue pas deux sources du même lieu de deux villes différentes et `resolvePlace` réinitialise homonym à false lors de la résolution. Les étiquettes UI avertissent sur la précision ; absence de diagnostic de distance, d’appartenance polygonale et d’inversion plausible.

### G08 — Restitution géographique incomplète (P2)

CSV météo : seulement timestamp/GHI/DNI/DHI/température/vent ; aucun CRS, coordonnées, unité de rayonnement, statut position ou référence source embarqués dans le fichier. PDF projet : champs déclarés et sources/qualités, estimations/historique, pas snapshot géographique canonique de dossier/météo. Page Rapports : écran préparatoire ; 0 rapport et 0 preuve de génération en base. **Export dossier géographique complet : NON VÉRIFIÉ / non identifié dans le chemin étudié.** Aucun téléchargement n’a été exercé pendant l’audit.

## 6. Tableau des localités testées

Les coordonnées ci-dessous sont celles réellement lues en base et affichées par recherche locale sans filtre pays, pas des coordonnées d’installation. Les nouvelles recherches Nominatim/PVGIS/NASA sur les cinq lieux n’ont pas été lancées car elles écriraient journaux/cache. Les réponses Dapaong enregistrées sont des preuves historiques relues.

| Cas | Latitude ; longitude | Source | Pays/région en recherche locale | Précision / ambiguïté | Preuve et statut |
|---|---|---|---|---|---|
| Dapaong | 10,862250 ; 0,207620 | GeoNames | Non renseignés | Centre, précision terrain inconnue | Base + navigateur : trouvé |
| Dapaong, deuxième référence | 10,859545 ; 0,204312 (localité DB) | OSM/Nominatim | Non renseignés | Centre ; deux sources étiquetées Homonyme | Base + navigateur : trouvé |
| Lomé | 6,128740 ; 1,221540 | GeoNames | Non renseignés | Centre, association pays non établie par la chaîne interne | Base + navigateur : trouvé |
| Abidjan | 5,354440 ; −4,001670 | GeoNames | Non renseignés | Centre, association pays non établie par la chaîne interne | Base + navigateur : trouvé |
| Korhogo | 9,458030 ; −5,629610 | GeoNames | Ivory Coast / Savanes, département Poro en base | Centre, précision terrain inconnue | Base + navigateur : trouvé |
| Cotonou | NON VÉRIFIÉ — aucune coordonnée locale disponible | Aucune ligne trouvée | Non disponible | Absence locale ne prouve pas absence chez le fournisseur | Base + navigateur : aucun résultat |

Dapaong avec filtre TG : aucun résultat local, cas négatif reproduit. Les autres filtres pays n’ont pas été rejoués ; leur effet est seulement prévisible depuis les relations, pas présenté comme test effectué.

### Chaîne Dapaong enregistrée

- Dossier `ea145fb4-4e3a-4f15-9124-1a6ac3588b29` : latitude 10,8595454, longitude 0,2043122 ; coordonnées originales identiques ; précision `locality_center`, confirmation historique true, note « centre de localité … non relevé terrain » ; date 01/12/2026 00:32:21 UTC. Aucun objet position versionné.
- Nominatim : deux réponses enregistrées (01/12 et 13/12), point 10,8595454 / 0,2043122, country Togo/state Région des Savanes ; aucune nouvelle requête.
- PVGIS : paramètres 10,8595 / 0,2043 ; `inputs.location` retourne les mêmes valeurs ; altitude modélisée 347 m ; récupération 01/12/2026 00:32:22,960 UTC. Cohérence numérique constatée après arrondi, pas mesure terrain.
- NASA : paramètres latitude 10,8595 / longitude 0,2043 ; GeoJSON `[0.204, 10.86, 244.69]` ; récupération 01/12/2026 00:32:44,936 UTC. Ordre GeoJSON distinct ; écart/arrondi constaté, pas précision métrique ni altitude interchangeable avec PVGIS.
- Site `3c3579e1-0279-48d3-8317-ae64ba641d91` : coordonnées du dossier intactes. Fiche PVGIS `8d702833-8652-4c5b-96e5-61e70871f92e` : unverified, pas snapshot position ni avertissements géographiques historiques.

## 7. Évaluation de la précision et classification proposée

**Faisable sans confondre dimensions, mais pas à implémenter pendant cette phase.** Conserver acquisition, confirmation utilisateur, qualité de preuve et résolution fournisseur comme champs/logiques distincts. Un statut dérivé versionné peut s’ajouter au JSON existant ; ne pas supprimer ses anciennes informations ni recalculer les historiques silencieusement.

| Classification envisagée | Correspondance possible | Limite à valider |
|---|---|---|
| NON_LOCALISÉ | Paire absente/invalide, tels les sites QA A/B | Ne pas transformer null en 0 ; anciens JSON malformés à traiter explicitement |
| LOCALITÉ_IDENTIFIÉE | Identité sourcée et centre disponible | Pays/région à vérifier ; identité par nom seul insuffisante |
| POSITION_APPROXIMATIVE | Centre conservé, point indicatif ou précision non établie | Doit rester approximatif même si l’utilisateur le confirme |
| POSITION_FOURNIE | Acquisition manual/map_selected/gps | Déclaration, pas validation SIG ; conserver précision unknown/device-reported |
| POSITION_VALIDÉE | Procédure vérifiable avec justificatif, validateur/date/critère | Aucun statut actuel ne prouve cette procédure ; `confirmed` ne suffit pas |

Les classes localité identifiée et position approximative peuvent coexister conceptuellement. Recommandation : état d’identité du lieu séparé de qualité du point, puis affichage synthétique selon une priorité explicite. Ne pas choisir arbitrairement un seuil GPS métrique ou une tolérance fournisseur sans décision d’ingénierie.

## 8. Impacts potentiels sur les simulations

| Moteur/parcours | Consommation géographique identifiée | Impact / limite |
|---|---|---|
| PV horaire Python | latitude, longitude, altitude, fuseau → `solar_resource_data` PySAM PVWatts v8 | Géométrie solaire ; mauvais point, ordre ou provenance peut affecter le résultat. Aucun pourcentage d’erreur chiffré sans simulation |
| PV CSV | Coordonnées fournies et nature/source déclarées ; pas dossier géographique obligatoire | Autorise un point hypothétique explicitement déclaré, sans vérification de correspondance fichier/point |
| PV météo enregistrée | Coordonnées actuelles du site relues côté serveur | Risque G02 ; validation météo ne certifie pas la position |
| Éolien | Site/localité/projet + météo validée, hauteur de mesure | Pas latitude/longitude consommées directement dans les chemins lus ; qualité du point météo influence la représentativité |
| CSP actuel | Site/localité/projet + DNI enregistré, bilan prescrit | Pas coordonnées dans le bilan physique lu ; ne pas inventer un suivi solaire géographique |
| Biomasse | Fiche/source/site et bornes énergétiques | Pas coordonnées consommées directement dans le chemin lu ; localisation affecte l’interprétation/approvisionnement |
| Batterie | Production PV et demande/configuration du même projet | Pas géométrie directe ; hérite des limites du PV et de l’alignement des données |
| Finance / optimisation / hybride | Résultats et identités de projets/sites, selon parcours | Limites indirectes des résultats amont ; aucune nouvelle exactitude géographique déduite |

Une simulation PV synthétique enregistrée utilise latitude 14,7167/longitude −17,4677, nature assumption. Ce n’est pas un calcul terrain Dapaong. Les cinq simulations enregistrées ne démontrent aucune validation géographique de site réel. Les erreurs éventuelles de production liées à la position sont **NON QUANTIFIÉES**.

## 9. Recommandations techniques priorisées

1. **P1 — Cohérence historique** : comparer point retenu, point demandé et point fournisseur avec règles versionnées ; choisir le snapshot météo/site au moment de la récupération pour tout calcul, pas une coordonnée mutable sans contrôle.
2. **P1 — Disponibilité géographique** : décision serveur commune selon qualité/preuve du point, statut météo, résolution et objectif de l’étude. Bloquer point absent/invalide/incohérent ; centre approximatif uniquement pour préétude explicitement déclarée ; position terrain validée selon procédure pour étude détaillée.
3. **P1 — Recherche administrative** : vérifier les sources de rattachement, filtrer pays avant pagination et afficher « rattachement non établi » ; ne pas attribuer Togo/Bénin/Côte d’Ivoire par déduction du seul nom.
4. **P2 — Traçabilité complète** : préserver source effective de position, date, CRS, precisionBasis, justificatif et versions dans dossier/météo/requête/rapport.
5. **P2 — Fournisseurs** : validateurs spatiaux avant réutilisation cache, payload brut conservé ; conventions GeoJSON/lat-lon et arrondis testées ; résoudre aussi le cache « JSON valide mais forme invalide » avant de le déclarer fiable.
6. **P2 — Homonymes** : séparer doublons de sources, lieux homonymes et identité administrative ; conserver avertissements après sélection.
7. **P2 — Exports** : joindre métadonnées géographiques et unités au CSV et aux rapports, sans présenter un centre confirmé comme relevé terrain.

Aucune de ces corrections n’est engagée. Aucun changement RLS requis n’est proposé pour l’audit. Une éventuelle évolution de schéma devra être justifiée séparément par le contrat approuvé, pas par une liste de colonnes anticipée.

## 10. Architecture cible proposée

```text
Identité administrative sourcée + centre de référence immuable
                       ↓
Position de site versionnée + acquisition + qualité/preuve
                       ↓
Requête fournisseur : requested_point + paramètres + date/version
                       ↓
Réponse brute + returned_point + résolution/documentation
                       ↓
Contrôle de cohérence spatiale versionné, sans correction silencieuse
                       ↓
Snapshot météo/position + avertissements + décision d’usage
                       ↓
Snapshot complet de simulation → Python → résultats → rapports
```

Le moteur reste déterministe et indépendant des fournisseurs. Les adaptateurs doivent enrichir la provenance, pas modifier les équations. Aucun géocodage inverse automatique ne remplace l’identification humaine du site ou une mesure. Un changement de position crée une nouvelle étude/source liée, sans déplacer les historiques.

## 11. Plan progressif et prérequis PHASE 33

1. Valider ce rapport et les priorités G01–G08 avec Joël ; distinguer préétude territoriale et dimensionnement de site.
2. Choisir la procédure POSITION_VALIDÉE : preuves acceptées, validateur, date, critères ; décider explicitement si un centre peut servir à une préétude et avec quels avertissements.
3. Définir le contrat de point canonique et les tolérances par fournisseur à partir de leur documentation ; vérifier les rattachements administratifs disponibles et leurs licences/sources.
4. Implémenter d’abord recherche/pagination/affichage administratif et contrat de cohérence snapshot, avec tests ciblés et conservation des historiques.
5. Brancher la décision d’usage commune sur météo/PV et sur les contrôles de représentativité éolien/CSP, sans réécrire les moteurs ni prétendre à une validation scientifique.
6. Étendre rapports/exports et effectuer une recette sur données de terrain autorisées, puis seulement envisager publication séparément approuvée.

Prérequis : accord sur la PHASE 33, coordonnées réelles et justificatifs contrôlés par l’ingénieur, sources administratives fiables, autorisation de nouvelles récupérations métier si nécessaire. Les accords QA précédents ne permettent pas de remplacer les coordonnées Dapaong ni de convertir les sites QA en données scientifiques.

## 12. Tests nécessaires avant validation

| Groupe | Tests requis | État actuel |
|---|---|---|
| Nombres/CRS | null, NaN, limites, zéro explicite, virgule, ordre inversé plausible, CRS importé absent/différent | Tests existants partiels réussis ; inversion/CRS importé à compléter |
| Recherche | cinq lieux avec/sans pays, homonymes inter-pays/régions, doublons sources, >30 résultats, absence de rattachement | Sans pays et Dapaong/TG exercés ; autres variantes NON VÉRIFIÉES |
| Position | centre confirmé restant approximatif ; GPS sans/avec preuve ; corrections/revisions ; anciens dossiers malformés | Régressions pures existantes ; terrain réel et sauvegarde complète NON VÉRIFIÉS |
| Fournisseurs | requested/returned mismatch, GeoJSON, arrondi, réponse hors domaine, cache malformé puis corrigé | Dapaong historique numériquement inspecté ; cas d’échec NON VÉRIFIÉS |
| Météo → PV | site changé après récupération, snapshot ancien, origine source différente, géographie non validée malgré météo validée | Relecture serveur testée ; contrôle spatial absent à concevoir |
| Versions | ancien dossier + nouvelles positions + données météo/production intactes | Architecture lue/tests unitaires ; aucune mutation de recette phase 32 |
| Cartes | point source/point retenu distincts, précision et avertissements, indisponibilité tuiles, mobile, lecture clavier | Carte Dapaong visible ; autres comportements NON VÉRIFIÉS |
| Exports | CSV + métadonnées/unités/CRS, PDF provenance et précision, rapport basé sur snapshot | Code lu uniquement ; téléchargement/génération NON VÉRIFIÉS |
| Accès | contrats nouveaux sans élargissement d’accès, deux comptes, admin, aucune fuite de coordonnées privées | NON VÉRIFIÉ dans cette phase ; preuves QA antérieures non rejouées |
| Scientifique | comparaison modèles et mesures terrain, sensibilité géographique avec hypothèses documentées | NON VÉRIFIÉ ; aucune simulation lancée |

### Décision finale

- **Techniquement fiables** : bornes numériques, séparation acquisition/confirmation/précision dans le nouveau contrat, protection des météos immuables, provenance brute fournisseur, remplacement serveur des coordonnées client PV, avertissements des dossiers anciens.
- **Approximatifs** : centres GeoNames/Nominatim, clic carte, précision appareil non vérifiée, données NASA/PVGIS de grille, altitude fournisseur.
- **Bloquants pour garantir une étude de site précise** : rattachement administratif incomplet, absence de preuve terrain, absence de contrôle requested/returned et snapshot, origine de position pas uniformément propagée.
- **Risques scientifiques** : géométrie PV incohérente avec météo historique, confusion confirmation/exactitude, représentativité locale non garantie, perte de contexte lors d’export.
- **PHASE 33** : attend validation de ce rapport et des critères géographiques ; aucune correction commencée.
