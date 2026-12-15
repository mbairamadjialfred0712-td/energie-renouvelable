# Refonte UltraPro du tableau de bord (PROMPT 29)

Date : 13 décembre 2026. Refonte de présentation et lectures seules. Aucune donnée, permission, migration, équation, moteur ou configuration de production modifiée ; aucune publication ; PVGIS toujours non raccordé aux calculs.

L’image de référence annoncée n’était pas jointe au message : la refonte suit la description écrite.

## 1. Composants modifiés
- `src/routes/_authenticated/dashboard.tsx` : accueil personnalisé (nom du profil), dernière opération enregistrée, bloc « Rechercher un lieu pour démarrer une étude » avec exemples (Lomé, Dapaong, Abidjan, Cotonou, Ouagadougou) qui lancent la recherche existante, état d’erreur avec « Réessayer », squelettes de chargement, bandeau de transparence scientifique.
- `src/features/dashboard/study-overview.tsx` : 5 cartes KPI (chargement, « — » si indisponible, jamais 0 par défaut), « Mes sites d’étude récents » avec aperçu cartographique, « Données météorologiques récentes » avec statuts colorés, « État des études » (barres), « Couverture des données énergétiques », simulations récentes, suivi des projets, activité récente.
- `src/features/dashboard/study-pipeline.ts` : dernière opération, progression des dossiers, fiches par fournisseur.
- `src/lib/dashboard.functions.ts` : lecture du nom d’affichage du profil de l’utilisateur.
- `src/components/app/app-shell.tsx` : entrée active en vert, profil (adresse, rôle) au-dessus de la déconnexion ; toutes les entrées conservées ; menu rétractable sous 1024 px.
- `src/styles.css` : couleurs d’état « avertissement » (orange) et « succès » (vert).

## 2. Sources de données (lecture sous les droits de l’utilisateur)
Dossiers de site (propriétaire), fiches météo, simulations, projets, rapports, appels fournisseurs (propriétaire), fiches de ressources, profil. Aucune valeur statique.

Règles appliquées :
- « Données à valider » = fiches météo « non vérifiée » ou « à examiner » + positions non confirmées.
- « Simulations exécutées » = terminées + échouées ; brouillons, en attente et en cours exclus.
- Pourcentages de l’état des études calculés sur les dossiers réels (météo liée, position confirmée). Les simulations étant rattachées aux projets et non aux dossiers, elles sont comptées sans pourcentage par dossier. Barres plutôt que graphique circulaire : les étapes ne sont pas des parts d’un même total.
- Couverture : nombres de fiches par catégorie, aucun taux inventé ; « Réseaux électriques : aucune source intégrée ».
- Rapports : « Génération non disponible ». Altitude : non enregistrée dans les dossiers, donc non affichée.

## 3. Tests réalisés
- 13 tests du tableau de bord réussis ; contrôle de types sans erreur.
- Navigateur, compte de Joël (1280, 820, 390 px) : toutes les sections visibles, aucun débordement horizontal ; KPI : 1 site, 3 fiches météo, 1 projet, 5 simulations exécutées, 2 données à valider.
- Exemple « Dapaong » → recherche existante lancée ; pages Ressources, Simulations, Projets, Finance toujours ouvertes ; profil visible ; menu mobile et déconnexion accessibles.
- Erreur réseau simulée : message, bouton « Réessayer » et 5 cartes « — ».
- Clics dossier / fiche météo / simulation vérifiés lors de l’intervention précédente.

## 4. Limites restantes
- État vide (compte sans aucune donnée) et isolation entre deux comptes ordinaires non exercés dans le navigateur.
- Recherche de lieu : aucun journal dédié ; seules les requêtes fournisseurs réussies apparaissent dans l’activité.
- Dossier Dapaong toujours « position à confirmer » ; deux fiches QA synthétiques de type non documenté.
- Carte générale : dossiers de site non ajoutés. Tableau de bord public inchangé. Version publiée non mise à jour.

## 5. Alignement sur l’image de référence (13 décembre 2026)
Image reçue après la première livraison. Repris : salutation, boutons avec icônes, pastille « Dernière mise à jour », bloc de recherche teinté, cinq cartes à icône ronde colorée et lien « Voir… », carte de site avec vignette cartographique, lignes météo avec fournisseur et statut, rangée État des études (anneau) / Couverture (barres) / Activité, bandeau « En savoir plus », menu sans chevrons avec nom du profil.

Écarts volontaires, faute de données réelles : pas de bouton « Utiliser ma position » (le GPS reste dans le dossier, avec confirmation) ; pas d’altitude ; anneau = part des dossiers avec météo ; barres de couverture seulement pour PVGIS et NASA (part des dossiers), nombres de fiches pour éolien et biomasse, « Non intégré » pour les réseaux (aucune source GWA, FAO, Enedis/OSM dans l’application) ; simulations récentes, suivi des projets et couverture territoriale conservés sous le bandeau.

Tests : 13 tests, contrôle de types, navigateur 1536 / 820 / 393 px sans débordement, liens dossier, fiche météo, simulation, projets, nouvelle étude et exemple « Korhogo » vérifiés.
