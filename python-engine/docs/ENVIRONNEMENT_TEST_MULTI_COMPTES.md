# Environnement de test multi-comptes — PROMPT 31C

Audit initial : 25 décembre 2026 (UTC). Mise à jour : 26 décembre 2026 (UTC).
Statut actualisé au 28 décembre 2026 : **A et B connectés ; sites QA A/B créés et relus ; isolation projets et sites A ↔ B exercée, météo/dossiers restant non testés**.

### Complément du 28 décembre — site QA Alfred

Joël autorise le seul site `QA Site Isolation A`, sans modifier le projet, les rôles ni les données existantes d’Alfred. Création par le formulaire connecté A : ID `e4415d99-b218-4b6e-9f2f-da0bc2ff30fa`, propriétaire `8f07bfd3-17b6-468d-b9f4-8969f39537c2`, statut brouillon, mention `DONNÉE DE TEST - NON SCIENTIFIQUE`, sans coordonnées ni localité. Sous chaque compte, son site propre apparaît et celui de l’autre est absent de la liste ; les API ciblées croisées retournent HTTP 200 et zéro ligne. Les deux comptes restent `viewer` ; aucune permission ni aucun rôle modifié. Les liens projet/site/localité/météo ne sont pas établis. Météos et dossiers restent hors de cette autorisation et non testés. Aucune publication ni simulation.

### Reprise effective après confirmation de la présence de B

Le compte `teraderz86@gmail.com` est retrouvé avec UUID `50cff36e-017a-4d07-b8f7-574623033989`, profil Tera Derz, confirmation email enregistrée le 27 décembre 2026 à 05:37:09 UTC. A et B restent `viewer`, sans nouveau rôle. L’autorisation explicite en production permet les créations B par leurs formulaires existants :

- Projet `QA Projet Isolation B`, ID `f8704aa8-436d-4d4a-b226-db937207c858`.
- Site `QA Site Isolation B`, ID `f1eed56b-1bd0-46be-895d-37134adff2d7`, brouillon, sans coordonnées ni localité.
- Les deux portent la mention `DONNÉE DE TEST - NON SCIENTIFIQUE`, ont pour propriétaire B et sont relus sous B. Aucun lien projet/site/localité/météo n’est établi.

Alfred ouvre son projet existant, B ouvre le sien ; les accès projet croisés sont refusés à l’écran et renvoient zéro ligne en API utilisateur. Le site B est lisible sous B, invisible dans la liste et par ID sous Alfred. Les neuf tables privées contrôlées ne renvoient aucune ligne étrangère aux comptes connectés.

Lors de cette première reprise, aucun site A n’avait été créé ; le complément du 28 décembre ci-dessus lève ce seul prérequis. Aucune météo ni dossier QA créé : les rôles lecteurs et les prérequis de relations empêchent une préparation complète par les chemins autorisés actuels. Aucun privilège n’a été ajouté ni contourné. L’isolation complète météo/dossiers n’est pas validée. Le navigateur testé est celui de contrôle sur le serveur de développement utilisant la même instance Cloud, pas le navigateur personnel ni une recette publiée.

Les sections ci-dessous sont historiques ; leur ancien arrêt pour compte B absent est dépassé. Voir la nouvelle matrice de `TEST_FINAL_ISOLATION_MULTI_COMPTES.md`. Aucun compte, donnée existante, permission ou moteur modifié ; aucune suppression ni publication.

### Reprise du 27 décembre à 05:35 UTC

Joël déclare l’invitation acceptée. Les lectures ciblées des comptes sur `teraderz86@gmail.com`, y compris avec normalisation de l’adresse, retournent zéro ligne dans l’instance commune au site et à l’aperçu. Alfred est toujours présent, confirmé et viewer. Aucun identifiant ni rôle B n’est donc établi et aucun jeu QA B n’a été créé. Les tests croisés sont non réalisés ; la présence de B dans **More → Users de ce projet** est à confirmer avec Joël, sans demander de mot de passe ou de lien secret.

### Adresse B fournie le 26 décembre à 04:31 UTC

Joël a choisi `teraderz86@gmail.com` et déclaré contrôler cette adresse. La lecture ciblée des comptes ne retourne aucune ligne pour celle-ci ; aucun compte B n’a été créé. L’adresse précédemment fournie était celle d’Alfred et n’a pas été réutilisée.

L’invitation doit être envoyée par Joël depuis **More → Users → Add user → Send invitation**, puis acceptée depuis cette messagerie. Ne pas choisir **Create new user**, qui crée un compte déjà confirmé. Aucun outil d’invitation durable n’est disponible dans cette session ; aucune invitation ni aucun email n’a été envoyé par l’agent.

Les mentions d’adresse manquante dans les sections historiques ci-dessous sont dépassées par cette mise à jour. Les créations de ressources et la recette croisée attendent toujours l’existence et la confirmation de B ; aucun rôle, permission, donnée Alfred ou moteur n’a été modifié.

## Mise à jour — autorisation de Joël du 26 décembre

Joël a choisi « Autoriser en production » : le compte B et ses ressources QA peuvent être créés dans l’instance commune au vrai site et à l’aperçu, potentiellement visibles par l’administrateur. Le blocage lié à la destination est levé. Les sections suivantes conservent l’audit initial et sa décision avant cet accord ; elles ne décrivent pas un refus actuel de production.

### Vérifications et limites actuelles

- Une nouvelle lecture filtrée sur l’adresse souhaitée `qa.multicomptes@energie-renouvelable.test` ne retourne aucun compte. Aucun compte B créé ni identifiant attribué.
- Le parcours existant `src/routes/register.tsx` utilise l’inscription Auth avec email, mot de passe et redirection vers la connexion ; il affiche la demande de vérification de messagerie lorsqu’aucune session n’est créée. Aucun code ni réglage de ce parcours n’a été modifié.
- Les réglages Auth hébergés ne sont pas déclarés vérifiés : le code seul ne prouve pas qu’une confirmation est activée. Aucune tentative d’inscription ni aucun email envoyé aujourd’hui.
- La documentation Cloud prévoit l’ajout par **More → Users → Add user → Send invitation** avec lien sécurisé. L’option **Create new user**, qui crée un compte déjà confirmé, ne sera pas utilisée. Aucun outil de création durable/invitation n’est disponible ici ; la procédure humaine de confirmation sera nécessaire, sans mot de passe dans le chat.
- Une adresse de test contrôlée par Joël est demandée pour recevoir et valider le lien. L’adresse souhaitée reste un souhait, pas une boîte dont l’existence ou la réception ont été établies.
- Le schéma des projets, sites, localités et fiches météo a été relu pour préparer leurs relations. La météo exige site et localité ; aucune référence à des données d’un autre compte ne sera utilisée. Les données seront créées seulement après existence et confirmation de B, puis vérification du rôle ordinaire.
- Aucun compte temporaire déjà confirmé, aucune modification directe des comptes Auth, aucun ajout de rôle ni modification RLS ne seront employés comme raccourci.
- Alfred et son projet restent inchangés. La préparation de ses sites/météos n’est pas autorisée par la seule décision sur la destination B.

### État des créations et des tests au 26 décembre

| Élément | État |
|---|---|
| Destination production pour B | Autorisée explicitement |
| Adresse contrôlée et confirmation | Attend Joël |
| Compte B durable ordinaire | Non créé |
| QA Projet Isolation B | Non créé |
| QA Site Isolation B | Non créé |
| Météo DONNÉE DE TEST - NON SCIENTIFIQUE | Non créée |
| Propriétaires et liens des nouveaux jeux | Non vérifiés, aucun jeu créé |
| Isolation A ↔ B | Non testée |
| Publication / calcul scientifique | Aucun |

Le prochain prérequis n’est plus l’autorisation de production, mais l’identité de messagerie contrôlée et la confirmation sécurisée de B. Aucun secret n’a été généré, enregistré dans le rapport ou demandé à Joël.

## 1. Environnement utilisé

L’aperçu de développement et le site publié de ce projet utilisent la même instance Lovable Cloud. Les informations de configuration renvoyées par l’outil du projet confirment que les outils de cette session et le client sont reliés à cette instance active.

Une adresse d’aperçu et un serveur local distincts ne constituent donc pas un environnement de données isolé. Aucun environnement isolé n’est disponible dans le contexte actuel de ce projet. Aucun autre projet n’a été relié ou modifié.

Conformément au mandat, aucune création n’a été effectuée dans cette instance partagée : une confirmation explicite de son utilisation en production serait nécessaire. L’autorisation conditionnelle reçue ne vaut pas cette confirmation.

## 2. Audit préalable et preuves

| Contrôle | Résultat constaté | Preuve technique | Limite |
|---|---|---|---|
| Instance | Lovable Cloud actif ; outils et client sur la même instance | Informations du projet | Pas de base de test séparée dans ce contexte |
| Utilisateurs | 8 comptes, 8 profils, 1 administrateur | Comptages SELECT des comptes, profils et rôles | Inventaire agrégé, aucune adresse de tiers divulguée |
| Alfred | Présent ; profil Alfred Mbaïramadji ; rôle viewer | Lecture filtrée des profils et rôles | Pas de session utilisateur ouverte |
| Données Alfred | 1 projet, 0 site, 0 fiche météo | Comptages filtrés par propriétaire | Insuffisant pour les tests site/météo |
| Adresse B souhaitée | Aucun compte correspondant | Comptage filtré sur l’adresse demandée | Acceptation par le fournisseur non testée |
| Tables | Projets, sites, météo, dossiers, localités, profils et rôles présents, RLS activée | Lecture de pg_class | Inspection, pas test d’accès |
| Politiques | Projets/sites : propriétaire ou admin ; météo : même lecture avec authentification ; dossiers : propriétaire uniquement | Lecture de pg_policies | Aucune mutation ni lecture croisée |

Ces requêtes sont des lectures d’audit, pas des réponses de l’application sous les sessions A et B.

## 3. Comptes et ressources

### Compte A existant

- Alfred Mbaïramadji, identifiant `8f07bfd3-17b6-468d-b9f4-8969f39537c2`.
- Rôle actuel : viewer, aucun rôle ajouté.
- Projet existant conservé sans modification. Son adéquation au test projet reste à confirmer lors de la recette.
- Aucun site ni fiche météo. Leur création pour A demande une autorisation distincte, conformément au §4 du mandat.

### Compte B demandé, non créé

- Adresse souhaitée, et non compte existant : `qa.multicomptes@energie-renouvelable.test`.
- Aucun identifiant utilisateur attribué, aucun mot de passe généré ou affiché.
- Acceptation de l’adresse et réception d’une confirmation : non testées. Si le parcours exige une boîte joignable, Joël devra fournir une adresse QA qu’il contrôle ; aucune boîte existante n’est inventée.

| Ressource prévue | Résultat |
|---|---|
| QA Projet Isolation B | Non créé |
| QA Site Isolation B | Non créé |
| Fiche météo DONNÉE DE TEST - NON SCIENTIFIQUE | Non créée |
| Relations site/localité/météo/projet | Non créées |
| Appel d’un moteur scientifique | Aucun |

## 4. Création sécurisée : limites constatées

La documentation de l’outil de session QA intégré indique qu’il crée un compte temporaire déjà confirmé, supprimé à la fin du tour dans ce contexte partagé. Il ne convient donc pas comme compte durable à l’adresse demandée avec confirmation conservée. Il n’a pas été exécuté.

Un compte durable devra passer par le mécanisme sécurisé d’inscription de la destination retenue, sans désactiver la confirmation ni les protections. Les réglages Auth hébergés n’ont pas été relus et ne sont pas déclarés validés ; aucune configuration n’a été changée et aucun email n’a été envoyé.

La politique d’insertion météo exige un propriétaire authentifié, can_write_resource et un lien site/localité cohérent. Le rôle ordinaire n’autorise donc pas automatiquement cette création. Le mandat interdit d’ajouter des privilèges : un mécanisme autorisé de préparation des données devra être vérifié dans la destination retenue, sans promotion de B ni contournement depuis le navigateur.

## 5. RLS et séparation des données

| Donnée | Règle de lecture inspectée | Exception admin |
|---|---|---|
| Projet / site | can_access(owner_id) : propriétaire ou administrateur | Oui |
| Météo | Utilisateur authentifié et can_access(owner_id) | Oui |
| Dossier de référence | owner_id = auth.uid() | Aucune dans cette politique |

RLS activée sur les sept tables inspectées. Les politiques sont seulement lues ; aucune opération de création n’ayant eu lieu, aucune mutation des règles n’a été effectuée. Ce n’est pas une comparaison avant/après d’un nouvel environnement.

**Aucune preuve expérimentale de séparation A/B n’est établie**, car B et ses ressources n’existent pas. Aucun parcours navigateur, test de route directe ou réponse réseau A/B n’a été exercé. L’inspection RLS ne remplace pas ces tests.

## 6. Prérequis et décision à valider

### Option recommandée : environnement séparé

Créer ou désigner un projet de test indépendant et vérifier que sa base et ses comptes sont distincts de la production avant toute création. La documentation Lovable décrit le remix depuis le menu du projet : Remix, ou Settings → General → Project actions → Remix project. Un remix copie le code et la structure Cloud sans les données ; sa disponibilité et son isolement effectif devront être vérifiés dans la copie. Aucun remix n’a été lancé ici.

Alfred et son projet ne doivent pas être supposés présents dans une copie sans données. La préparation d’un compte A de test dans cette destination et de ses jeux exige donc un accord adapté ; ne pas copier implicitement ses données ou accès.

### Autre option : instance actuelle de production

Exige une confirmation explicite de Joël autorisant le compte B et ses ressources fictives dans l’instance partagée. Ces enregistrements pourraient apparaître dans les vues administrateur de la plateforme. Une étiquette QA ne constitue pas un isolement de production.

### Prérequis communs

1. Confirmer une adresse de test contrôlée si la confirmation doit être reçue.
2. Autoriser séparément les jeux complémentaires du compte A si nécessaires, sans toucher au projet Alfred existant.
3. Garder les comptes ordinaires et n’ajouter aucun rôle.
4. Préparer les relations nécessaires et une météo fictive explicitement identifiée, non validée et jamais envoyée aux moteurs.
5. Vérifier ensuite les propriétaires et lectures croisées avec les deux sessions effectives ; ne conserver aucun secret dans le rapport.

## 7. Bilan

| Critère | Statut |
|---|---|
| Alfred ordinaire | Vérifié par inventaire |
| Deux comptes ordinaires distincts disponibles | Non établi |
| Environnement isolé dans le projet actuel | Non disponible |
| Compte B et ressources B créés | Non réalisé |
| Jeux complets et distincts A/B | Non établi |
| Appartenance des nouveaux enregistrements | Non testée, aucun créé |
| RLS inchangée par cette intervention | Aucune mutation effectuée |
| Isolation applicative A ↔ B | Non testée |

Conclusion : **arrêt conforme au mandat avant création en production**. Aucun compte existant, donnée, permission, rôle, moteur ou configuration Auth modifié ; aucune suppression ni publication. Le rapport et la feuille de route sont enregistrés, ainsi que les contraintes QA en mémoire. Reprise suspendue au choix et aux autorisations de Joël.