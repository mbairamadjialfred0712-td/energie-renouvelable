# Validation multi-comptes et périmètre administrateur du tableau de bord (PROMPT 31)

Essais : 22–24/12/2026 · aperçu de développement (même base que le site publié) · rien publié.
Aucune donnée, permission, rôle, migration, moteur ni équation modifié. Aucun compte créé.

## Synthèse

- Un compte ordinaire ne voit ni n’ouvre aucune donnée privée d’un autre compte : vérifié sous le compte d’Alfred, par lecture directe des données et par 7 adresses directes.
- L’administrateur voit, par conception des règles d’accès, les projets, fiches météo et simulations de tous les comptes, mais seulement ses propres dossiers de site. Le tableau de bord le dit désormais explicitement.
- Limite principale : un seul compte ordinaire possède des données (1 projet). L’isolation entre deux comptes ordinaires ayant chacun des dossiers et fiches météo n’a pas pu être exercée.

## 1. Architecture d’accès existante

Rôles (table `user_roles`) : admin, engineer, analyst, viewer. 8 comptes : 1 administrateur (Joël), 1 lecteur + ingénieur, 6 lecteurs. Un nouveau compte reçoit « viewer ». Seul l’administrateur attribue ou retire « engineer » (`set_tester_engineer`, journalisé, ne touche jamais un administrateur).

Toutes les tables publiques (48) ont la sécurité par ligne activée. Chaque ligne porte `owner_id`.

| Donnée | Lecture | Écriture |
|---|---|---|
| Projets, simulations et résultats, scénarios, rapports, sites d’étude | propriétaire ou administrateur (`can_access`) | propriétaire ou administrateur ; simulations et résultats : aucune écriture depuis le navigateur |
| Fiches météo | propriétaire ou administrateur | propriétaire ingénieur, ou administrateur |
| Dossiers de site, appels fournisseurs | propriétaire uniquement (administrateur exclu) | serveur uniquement |
| Ressources (solaire, éolien, biomasse) | propriétaire ou administrateur | propriétaire ingénieur, ou administrateur |
| Historique et pré-analyses de projet | propriétaire uniquement | propriétaire |
| Profils, rôles | soi-même uniquement | — |
| Historique des rôles, imports de population | administrateur | — |
| Référentiel (pays, localités de référence, technologies) | tous | administrateur |

Tableau de bord : une seule fonction serveur authentifiée (`getDashboardSummary`) lit avec les droits du compte connecté ; elle ne contourne pas les règles. Dossiers et appels fournisseurs sont en plus filtrés sur le compte connecté ; projets, fiches météo et simulations ne le sont pas, d’où les totaux globaux de l’administrateur.

## 2. Tests des deux comptes

Comptes utilisés : Joël (administrateur, propriétaire des données) et Alfred (lecteur, compte autorisé le 05–06/12, 1 projet). Aucun compte client.

Lecture directe des données avec la session d’Alfred (16 tables privées) :

| Table | Lignes visibles | Dont d’un autre compte |
|---|---|---|
| Projets | 1 (le sien) | 0 |
| Historique de projet | 1 (le sien) | 0 |
| Dossiers de site, fiches météo, simulations, résultats, sites d’étude, rapports, scénarios, appels fournisseurs, ressources, demandes, fiches batterie, configurations de stockage, hypothèses financières, pré-analyses | 0 | 0 |
| Rôles / profils | 1 / 1 (les siens) | 0 |
| Historique des rôles, imports de population | 0 | 0 |

Sans connexion : 0 ligne sur ces mêmes tables ; seuls le référentiel de pays (247) et les localités de référence (356) sont lisibles.
Sous Joël : 2 projets (dont 1 d’Alfred), 1 dossier, 3 fiches météo, 5 simulations, 54 résultats ; 2 localités privées en plus du référentiel.

Résultat : réussi pour le sens « compte ordinaire → données de l’administrateur ».

## 3. Accès directs aux adresses (sous Alfred)

| Adresse d’une donnée de Joël | Affichage | Donnée exposée |
|---|---|---|
| Projet | « Projet inaccessible » | aucune |
| Stockage du projet | « Projet inaccessible » | aucune |
| Dossier de site Dapaong | « Dossier inaccessible » (auparavant : page d’erreur générique) | aucune |
| Fiche météo PVGIS | « Fiche introuvable » | aucune |
| Simulation PV | « Simulation introuvable » | aucune |
| Nouvelle simulation à partir d’une fiche météo de Joël | « Fiche météo introuvable ou inaccessible » | aucune |
| Gestion des testeurs | « Accès réservé » ; entrée absente du menu | aucune |

Captures : dossier Fichiers `Validation_multi_comptes_captures`.

## 4. Vue utilisateur et vue administrateur

| Élément | Compte ordinaire (Alfred) | Administrateur (Joël) |
|---|---|---|
| Bandeau | aucun | « Vue administrateur : les projets, fiches météo et simulations affichés sont ceux de tous les comptes… Les dossiers de site restent uniquement les vôtres. » |
| Sites d’étude | Mes sites d’étude : 0 | Mes sites d’étude : 1 |
| Fiches météo | Mes fiches météo : 0 | Fiches météo de la plateforme : 3 · dont 3 à vous |
| Projets | Mes projets : 1 | Projets de la plateforme : 2 · dont 1 à vous |
| Simulations | Mes simulations : 0 | Simulations de la plateforme : 5 · dont 5 à vous |
| Titres des blocs | « Suivi de mes projets » | « … · plateforme », « Suivi des projets de la plateforme » |
| Date d’en-tête | Dernière mise à jour | Dernière activité de la plateforme |

La logique globale est cohérente avec les règles d’accès : seul l’étiquetage manquait. Aucun droit n’a été élargi ; l’identifiant du propriétaire n’est pas envoyé au navigateur, seulement « à vous / autre compte ».
Incohérence relevée, non modifiée : l’administrateur ne lit pas les dossiers de site des autres comptes alors qu’il lit leurs fiches météo. « Sites d’étude de la plateforme » n’existe donc pas aujourd’hui ; l’ajouter exigerait un changement de permission.

## 5. Projets homonymes « Vérification PV Site Test »

| | Projet A | Projet B |
|---|---|---|
| Identifiant | 06ca6179-… | 6697a237-… |
| Propriétaire | Joël | Alfred |
| Création | 30/09/2026 | 13/12/2026 08:55 |
| Dernière modification | 22/10/2026 | 13/12/2026 (jamais modifié) |
| Statut | Brouillon | Conception |
| Localité | Localité QA Synthétique | aucune |
| Description | « Dossier de validation fonctionnelle, sans résultat énergétique calculé. » | « Test1 .1 » |
| Données liées | 3 simulations, 3 champs, 1 stockage, 1 hypothèse financière, 3 pré-analyses, 7 entrées d’historique | 1 entrée d’historique, rien d’autre |

Ce ne sont pas des doublons techniques : deux propriétaires, aucune donnée partagée. Rien supprimé, fusionné ni renommé.
Affichage appliqué dans le suivi des projets : localité et date de création sous le nom, plus « votre compte / autre compte » pour l’administrateur.

## 6. Note PVGIS « Raccordement au PV bloqué »

- Origine : texte écrit automatiquement à la préparation de la fiche le 01/12/2026 par la fonction de base `prepare_site_reference_weather` (migration 0031). La fonction utilisée aujourd’hui (`…_nullable`) ne contient plus cette phrase.
- Stockage : champ `notes` de la fiche « PVGIS TMY — Dapaong » (8d702833-…). Jamais modifié depuis la création.
- Statut de la fiche : non vérifiée.
- Même idée figée ailleurs, non modifiable : provenance (`pv_integration_status: pending_scientific_timing_validation` et « limitations »).
- Affichage : page de détail de la fiche météo (`weather-ui.tsx`), comme texte libre.
- Lien avec la décision du 16/12 : la raison écrite est périmée (la méthode horaire est acceptée, résultats marqués « non validés »), mais l’effet reste vrai pour cette fiche : non vérifiée, elle ne peut pas lancer de calcul.
- Le champ `notes` est techniquement modifiable par son propriétaire ; il n’a pas été touché.

Proposition (à valider, aucune migration nécessaire) : afficher trois lignes distinctes sur la fiche —
1. Statut de validation : non vérifiée / validée (champ `status`) ;
2. Raccordement au calcul PV : calculé à l’affichage selon la règle en vigueur ;
3. Commentaire historique : la note, datée du jour de création et présentée comme telle.

## 7. Corrections d’interface

Faites (présentation uniquement) :
- Libellés administrateur et bandeau (§4) ; distinction des projets homonymes (§5).
- Contraste : gris secondaire et bleu d’information légèrement assombris ; 0 texte sous 4,5:1 mesuré à 1280 et 390 px (5 auparavant). La teinte s’applique à toute l’application.
- Zones cliquables portées à 24 px : exemples de lieux, liens d’en-tête de bloc, « Ouvrir », « En savoir plus », liens de projets.
- Message clair « Dossier inaccessible » au lieu de l’erreur générique.
- 1 test automatique ajouté (part personnelle / total, projets homonymes) : 14 tests du tableau de bord réussis ; construction sans erreur.

Proposées, non faites : « Voir les alertes » vers les positions à confirmer ; « Activité → Toutes » vers une vraie liste d’activité ; affichage en trois lignes de la fiche météo (§6).

## 8. Anomalies restantes

- Lien « Recherchez un lieu » de l’état vide : 19 px de haut (vu après la dernière correction, non corrigé).
- Cartes administrateur : libellés longs sur trois lignes à 1280 px.
- Page « Suivi démographique » : le bouton « Importer maintenant (admin) » est visible par un lecteur ; le refus côté serveur n’a pas été exercé.
- Après la dernière retouche des zones cliquables (« En savoir plus », liens du bloc Projets), la mesure sous le compte administrateur n’a pas été rejouée ; elle l’a été sous Alfred.

## Non testé

- Deux comptes ordinaires possédant chacun dossiers et fiches météo (Alfred est lecteur et n’en a pas ; aucune donnée ni rôle créé).
- Tentatives d’écriture ou de suppression sur les données d’un autre compte (règles lues, non exercées, pour ne risquer aucune donnée).
- Site publié ; déconnexion ; compte ingénieur ou analyste.

## 9. Recommandations avant la phase suivante

1. Autoriser un second compte de test « ingénieur » avec un dossier et une fiche météo, pour l’isolation entre comptes ordinaires et les essais d’écriture.
2. Décider si l’administrateur doit voir les dossiers de site des autres comptes (changement de permission) ou rester ainsi.
3. Valider l’affichage en trois lignes de la fiche météo et le sort de la note PVGIS.
4. Faire vérifier le bouton d’import démographique sous un compte lecteur.
5. Publier après validation : ces corrections ne sont pas en ligne.
