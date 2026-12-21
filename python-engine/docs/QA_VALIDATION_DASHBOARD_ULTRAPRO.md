# QA — Validation du tableau de bord UltraPro (PROMPT 30)

Date des essais : 19–21/12/2026 · Environnement : aperçu de développement (même base que le site publié), compte de Joël (administrateur) · Navigateur de contrôle Chromium automatisé.
Rien n’a été publié, aucune donnée supprimée, aucune permission ni migration modifiée, aucun fichier de moteur scientifique touché.

Légende : **Réussi** · **Échoué** · **Partiel** (partiellement validé) · **Non testé**.

## 1. Résumé

Le tableau de bord est fonctionnel et fidèle aux données réelles : les 5 indicateurs correspondent aux enregistrements de la base, les 52 clics testés mènent à la bonne page, aucun débordement horizontal de 1440 à 320 px, aucune erreur de console ou de réseau. Sept anomalies mineures d’affichage ont été corrigées. Restent ouverts : des points de libellé liés à la vue administrateur, des contrastes légèrement insuffisants, la page Rapports (module non construit), l’état vide et l’isolation entre comptes, non rejoués dans cette phase.

## 2. Tableau de validation

### Visuel
| Élément | Résultat | Preuve | Correction nécessaire |
|---|---|---|---|
| Cohérence avec la maquette du Prompt 29 | Partiel | Comparaison à la description de la maquette : en-tête, recherche, 5 cartes, sites + météo, anneau / couverture / activité, bandeau. Écarts connus et volontaires : pas de « Utiliser ma position », pas d’altitude, barres limitées à PVGIS/NASA, anneau sans % de simulations | Aucune (écarts dus à l’absence de données réelles) |
| Hiérarchie, alignement, espacements | Réussi | Captures `dashboard_1440px_1/2.png` | — |
| Légende « État des études » | Échoué → corrigé | À 1440 px, « Rapport généré » chevauchait « Non disponible » ; après correction : libellé à 442 px, valeur à 530 px, capture `apres_corrections_etat_des_etudes.png` | Faite |
| Hauteur des trois cartes de la rangée d’état | Échoué → corrigé | « Activité récente » plus courte que ses voisines | Faite |
| Cartes KPI à 1440 px | Partiel | « Voir mes projets » et « Voir simulations » passent sur deux lignes | Cosmétique, à décider |
| Contrastes | Partiel | 5 styles de petit texte (12 px) mesurés entre 4,13:1 et 4,43:1, sous le seuil 4,5:1 : « Administrateur », « Dernière mise à jour », « Exemple : », badge « Méthode non documentée », motif de position. Reste du texte ≥ 4,5:1 | Assombrir légèrement le gris secondaire (couleur globale : validation requise) |
| Cohérence des icônes | Échoué → corrigé | « Rechercher un lieu » et « Territoires » avaient la même icône, ainsi que « Paramètres » et « Accès des testeurs » | Faite |
| Barre latérale : entrée active | Échoué → corrigé | Deux entrées surlignées sur `/geography/reference` et `/technologies/storage` ; après correction une seule entrée active sur 6 pages contrôlées | Faite |
| Débordement / chevauchement | Réussi | Largeur de page = largeur d’écran à 1440, 768, 390, 320 px ; aucun élément hors écran | — |
| Zones cliquables | Partiel | Exemples de lieux : 16 px de haut ; liens « Voir tous », « Détail », « Ouvrir » : 20 px (recommandé ≥ 24 px) | Agrandir les zones (mineur) |

### Fonctionnel (clic réel, page d’arrivée et titre contrôlés)
| Élément | Résultat | Preuve | Correction nécessaire |
|---|---|---|---|
| Bouton « Nouvelle étude » | Réussi | → `/geography/reference`, titre « Rechercher un lieu pour votre étude énergétique » | — |
| Bouton « Mes projets » | Réussi | → `/projects`, titre « Fiches projets », projet listé | Libellé, voir anomalie A1 |
| Recherche géographique (saisie « Dapaong ») | Réussi | Bouton désactivé à vide ; → `?query=Dapaong&launch=true`, résultat « Togo » affiché ; aucune nouvelle requête fournisseur enregistrée (cache) | — |
| Exemple cliquable « Dapaong » | Réussi | Même destination | — |
| Exemples « Lomé », « Korhogo », « Cotonou » | Non testé | Non cliqués pour ne pas créer de nouvelles requêtes fournisseurs | — |
| 5 cartes KPI | Réussi | Sites → recherche/dossiers ; Fiches météo → « Fiches météo par site » ; Projets → « Fiches projets » ; Simulations → « Simulations » ; À valider → fiches météo | À valider : voir A3 |
| Accès au dossier de site | Réussi | → dossier `ea145fb4…`, titre « Dapaong » | — |
| Accès aux 3 fiches météo | Réussi | Chaque clic ouvre la fiche portant le même nom (PVGIS TMY — Dapaong ; QA année 2026 ; QA semaine test) | — |
| Liens vers les 5 simulations | Réussi | Chaque clic ouvre la page de résultats portant le même nom | — |
| Liens projets (tableau de suivi, 2 lignes) | Réussi | → deux fiches projet distinctes | Homonymes, voir A2 |
| Lien « Positions à confirmer » | Réussi | → dossier Dapaong | — |
| Liens « Voir tous », « Toutes les fiches », « Voir tout », « Détail », « Toutes » ×2, « Mes projets », « Ouvrir » ×3, « En savoir plus » | Réussi | 11 liens, destination et titre contrôlés | « Toutes » de l’activité, voir A4 |
| Navigation latérale (15 entrées) | Réussi | Chaque entrée ouvre sa page (titres : Territoires, Ressources énergétiques, Demande énergétique, Technologies, Stockage par batteries, Simulations, Systèmes hybrides, Analyse financière, Fiches projets, Importation des documents, Rapports, Paramètres techniques, Accès des testeurs) | — |
| Accès aux rapports | Partiel | La page « Rapports » s’ouvre (`page_rapports.png`) mais affiche « Aucune donnée » : le module de génération n’est pas construit. Le tableau de bord l’indique (« Rapport généré : Non disponible », « Génération non disponible »). Boutons « Nouveau » et « Ajouter les premières données » non cliqués | Construire le module (hors phase) |
| Déconnexion | Non testé | Aurait mis fin à la session de test | — |

### Données (tableau de bord comparé à la base)
| Élément | Résultat | Preuve | Correction nécessaire |
|---|---|---|---|
| Sites d’étude (dossiers) | Réussi | Affiché 1 · base : 1 dossier appartenant à Joël | — |
| Fiches météo | Réussi | Affiché 3 · base : 3 (1 non vérifiée, 2 validées) | — |
| Projets | Partiel | Affiché 2 · base : 2, dont 1 appartenant à un autre compte, visible parce que Joël est administrateur | A1 |
| Simulations exécutées | Réussi | Affiché 5 · base : 5 terminées, 0 en préparation | — |
| À valider | Réussi | Affiché 2 = 1 fiche non vérifiée + 1 position non confirmée | — |
| Référentiel | Réussi | 247 pays, 19 régions, 63 départements, 358 localités, 2 sites, 49 ressources, 3 scénarios : identiques à la base | — |
| Historique d’activité | Réussi | 5 lignes datées, toutes retrouvées dans la base (projet 13/12 08:55, recherches 13/12 et 09/12, fiche PVGIS et NASA 01/12) | — |
| Statut géographique | Réussi | Dapaong : « Méthode non documentée », « Non confirmé » ; la base ne contient aucune position confirmée | — |
| Doublons / comptages | Partiel | Aucun doublon de fiche météo ; deux projets portent le même nom « Vérification PV Site Test » (deux comptes différents) | A2 |
| « Sites d’étude » : deux chiffres différents | Échoué → corrigé | La carte du haut comptait 1 dossier, la tuile du bas 2 sites du référentiel sous le même libellé ; la tuile s’appelle maintenant « Sites du référentiel » | Faite |
| Coordonnées | Échoué → corrigé | « 10.86° N, 0.20° E » → « 10,86° N ; 0,20° E » (format français) | Faite |
| Données inventées | Réussi | Aucune valeur fictive relevée ; rapports et réseaux affichés « Non disponible » / « Non intégré » | — |

### Scientifique
| Élément | Résultat | Preuve | Correction nécessaire |
|---|---|---|---|
| Fiche météo ≠ simulation | Réussi | 3 fiches et 5 simulations comptées séparément ; mention « Exécutée(s), préparées exclues » | — |
| PVGIS distinct de NASA POWER | Réussi | Badges et barres séparés ; la fiche PVGIS conserve sa source et ses limites | — |
| Données récupérées non validées d’office | Réussi | Fiche PVGIS « Non validée » ; bandeau « 1 fiche(s) météo et 1 position(s) restent à valider » | — |
| Avertissements visibles | Réussi | Bandeau scientifique, note de position, note de couverture (« pas des mesures sur site ») | — |
| Note PVGIS du tableau de bord | Échoué → corrigé | Le texte disait encore que les années typiques PVGIS n’étaient pas raccordées, ce qui n’est plus vrai depuis vos décisions du 16/12 ; remplacé par : seule une fiche validée alimente une simulation PV, méthode horaire PVGIS non validée | Faite |
| Simulations bloquées non présentées comme opérationnelles | Partiel | Fiche PVGIS non vérifiée : pas de bouton de simulation. Mais la fiche PVGIS elle-même contient toujours la note enregistrée « Raccordement au PV bloqué… », figée dans la donnée | A5 |
| Aucun moteur modifié | Réussi | Seuls trois fichiers d’interface ont changé ; aucun fichier du moteur Python ni des calculs. Les tests du moteur Python n’ont pas été relancés | — |

### Responsive
| Largeur | Résultat | Preuve |
|---|---|---|
| 1440 px | Réussi | Menu fixe, 5 cartes sur une ligne, `dashboard_1440px_*.png` |
| 768 px | Réussi | Menu en tiroir, cartes sur 2 colonnes, pas de défilement horizontal, `dashboard_768px_*.png` |
| 390 px | Réussi | Une colonne, tableau des projets défilable dans son cadre, `dashboard_390px_*.png` |
| 320 px | Réussi | Une colonne, textes lisibles, menu de 280 px avec déconnexion visible, `dashboard_320px_*.png`, `menu_320px.png` |
| Menu mobile | Réussi | S’ouvre, affiche profil et déconnexion, navigue vers Simulations et se referme (768, 390, 320 px) |

### Performance et sécurité
| Élément | Résultat | Preuve | Correction nécessaire |
|---|---|---|---|
| Temps de chargement | Partiel | Titre 0,5 s, indicateurs 1,3 s sur le serveur de développement ; non mesuré sur le site publié | Mesurer après publication |
| Requêtes répétitives | Réussi | 2 appels serveur au chargement, aucun doublon | — |
| Charge côté serveur | Partiel | Le résumé lit jusqu’à 2 000 localités et le détail horaire complet de 5 fiches météo uniquement pour compter les heures | Optimisation à prévoir (modification structurelle : validation requise) |
| Erreurs console / réseau | Réussi | Aucune sur l’ensemble du parcours | — |
| État de chargement | Réussi | 5 indicateurs en attente, aucun zéro affiché, `etat_chargement.png` | — |
| État d’erreur | Réussi | Alerte + 5 tirets « — », puis « Réessayer » recharge les valeurs, `etat_erreur.png` | — |
| État vide | Non testé | Aucun compte sans données disponible dans cette phase | Tester avec un compte de test |
| Accès sans connexion | Réussi | `/dashboard` renvoie vers `/login` | — |
| Règles d’accès existantes | Partiel | Règles lues, non modifiées : dossiers et requêtes fournisseurs réservés à leur propriétaire ; fiches météo, projets, simulations, rapports : propriétaire ou administrateur | — |
| Isolation entre utilisateurs | Non testé | Non rejouée en navigateur avec deux comptes dans cette phase | Deux comptes QA autorisés nécessaires |

## 3. Anomalies restantes

- **A1 — Vue administrateur.** Les cartes « Projets », « Simulations », « Fiches météo » comptent tout ce qui est accessible ; pour un administrateur, cela inclut les autres comptes, alors que les libellés disent « Mes projets ». « Dernière mise à jour » reprend aussi la création d’un projet par un autre compte.
- **A2 — Projets homonymes.** Deux « Vérification PV Site Test » impossibles à distinguer dans le tableau de suivi.
- **A3 — « À valider ».** Le lien mène aux fiches météo, où la position à confirmer n’apparaît pas.
- **A4 — « Activité récente → Toutes ».** Le lien ouvre les simulations alors que l’activité liste aussi projets, fiches et recherches.
- **A5 — Note figée de la fiche PVGIS Dapaong.** La fiche indique encore « Raccordement au PV bloqué », en contradiction avec la règle du 16/12 ; la donnée est immuable par conception.
- **A6 — Contrastes** de cinq petits textes sous 4,5:1.
- **A7 — Zones cliquables** de 16 à 20 px de haut.
- **A8 — Liens de cartes KPI** sur deux lignes à 1440 px.
- **A9 — Rapports.** Module non construit.

## 4. Corrections faites dans cette phase (interface uniquement)

1. Légende « État des études » sans chevauchement.
2. Une seule entrée active dans le menu.
3. Icônes distinctes pour « Rechercher un lieu » et « Accès des testeurs ».
4. Note PVGIS du tableau de bord mise à jour.
5. Tuile « Sites du référentiel » distinguée des dossiers.
6. Coordonnées au format français.
7. Cartes de la rangée d’état à hauteur égale.

Contrôle après correction : parcours ciblé en navigateur (6 pages pour le menu, légende, note, tuile, coordonnées, largeur à 390 et 320 px), 13 tests automatiques du tableau de bord réussis, construction sans erreur. Le parcours complet des 52 clics a été exécuté avant ces corrections et n’a pas été rejoué intégralement ensuite.

## 5. Corrections prioritaires proposées (validation requise)

1. A1 : choisir entre libellés neutres (« Projets accessibles ») ou compteurs limités à vos propres données.
2. A5 : décider si une nouvelle version de la fiche PVGIS doit porter la note à jour.
3. A6 et A7 : contraste et taille des zones cliquables.
4. A3 et A4 : destinations plus précises.
5. A2 : afficher le propriétaire ou la date à côté des projets homonymes.
6. État vide et isolation avec deux comptes de test ; mesure de vitesse sur le site publié ; allègement de la lecture serveur.

## 6. Captures

38 images dans le dossier Fichiers `QA_Dashboard_captures` : `dashboard_<largeur>px_<n>.png`, `menu_<largeur>px.png`, `etat_chargement.png`, `etat_erreur.png`, `page_rapports.png`, `apres_corrections_*.png`. Les captures `dashboard_*` datent d’avant les corrections.

## 7. Recommandation avant publication

Publication possible après votre validation : aucune anomalie bloquante, données exactes, aucun calcul touché. Il est conseillé de trancher A1 auparavant, car un administrateur lit aujourd’hui des totaux qui incluent d’autres comptes. Les corrections de cette phase ne sont pas publiées.
