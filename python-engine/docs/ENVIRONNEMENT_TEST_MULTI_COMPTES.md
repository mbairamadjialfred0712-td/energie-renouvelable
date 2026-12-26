# Environnement de test multi-comptes — PROMPT 31C

Date : 25 décembre 2026 (UTC). Statut : **bloqué avant toute création**.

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