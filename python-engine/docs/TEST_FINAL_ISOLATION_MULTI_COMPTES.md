# Test final d’isolation multi-comptes — PROMPT 31B

## Résultat actualisé — reprise avec B confirmé

Cette section remplace les conclusions d’arrêt historiques ci-dessous pour le périmètre effectivement exercé. B est désormais présent : `teraderz86@gmail.com`, profil Tera Derz, UUID `50cff36e-017a-4d07-b8f7-574623033989`. Création du compte enregistrée le 27 décembre 2026 à 05:36:58 UTC et confirmation email à 05:37:09 UTC. Alfred et B ont chacun uniquement le rôle `viewer`, lu directement dans `user_roles`.

**Conclusion actualisée au 28 décembre 2026 : isolation des projets et des sites vérifiée dans les deux sens ; isolation météo/dossiers et isolation générale non validées.** Les sessions utilisateur ont réellement été ouvertes sur le navigateur de contrôle à `http://localhost:8080`, qui utilise la même instance Lovable Cloud que la production. Cela ne constitue pas une recette de l’interface du site publié ni du navigateur personnel de Joël.

### Complément du 28 décembre — site QA Alfred autorisé

Joël autorise explicitement la création du seul site `QA Site Isolation A`, sans modifier le projet, les rôles ni les données existantes d’Alfred. Le formulaire Sites d’étude a créé sous la session Alfred le site `e4415d99-b218-4b6e-9f2f-da0bc2ff30fa`, en brouillon, avec la mention **DONNÉE DE TEST - NON SCIENTIFIQUE**, sans coordonnées, localité ni valeur énergétique inventée. Son propriétaire et sa relecture ont été vérifiés sous le vrai jeton A ; une lecture d’inventaire indépendante confirme les deux sites et leurs propriétaires distincts. Les deux comptes restent uniquement `viewer`.

Le site A est visible dans la liste d’Alfred, le site B en est absent ; l’API ciblée sur le site B retourne HTTP 200 et `[]`. Sous B, son propre site est visible, le site A absent ; la liste API retourne exactement le site B avec son propriétaire et l’API ciblée sur le site A retourne HTTP 200 et `[]`. Les identités Alfred et Tera Derz ont été vérifiées sur leur dashboard avant chaque navigation. Aucun site privé ne possède ici une page de détail dédiée : les témoins sont la liste applicative `/geography/sites` et la lecture API par identifiant, pas une route de détail inventée.

Les scripts de cette reprise sont `/tmp/browser/isolation-a-create/check.py` et `/tmp/browser/isolation-b-deny-a/check.py`, chacun terminé sans échec et avec une capture de la liste. Aucun moteur, fournisseur, météo, dossier, changement de rôle, suppression ni publication n’a été exécuté. Les résultats des projets restent ceux de la reprise précédente, pas des tests rejoués aujourd’hui.

### Ressources et créations autorisées

| Ressource | Identifiant | Propriétaire | État |
|---|---|---|---|
| Projet existant Alfred | `6697a237-7c14-4bd0-9151-0e3249a88c4f` | A `8f07bfd3-17b6-468d-b9f4-8969f39537c2` | Relu sans modification |
| QA Projet Isolation B | `f8704aa8-436d-4d4a-b226-db937207c858` | B | Créé par le formulaire connecté B, puis relu |
| QA Site Isolation B | `f1eed56b-1bd0-46be-895d-37134adff2d7` | B | Créé en brouillon par le formulaire connecté B, puis relu |
| QA Site Isolation A | `e4415d99-b218-4b6e-9f2f-da0bc2ff30fa` | A | Créé le 28 décembre sur autorisation distincte, en brouillon, puis relu |

Les deux créations B sont couvertes par l’autorisation explicite en production du PROMPT 31C. Elles portent la mention **DONNÉE DE TEST - NON SCIENTIFIQUE** ; le projet précise l’absence de simulation. Le site ne contient ni coordonnées, ni localité, ni valeur énergétique inventée. Les liens projet/site/localité/météo ne sont pas établis. Aucun moteur, fournisseur ou pré-analyse IA n’a été appelé. Le compte B n’a pas été créé par l’agent ; il a été retrouvé après confirmation humaine. Aucun compte, rôle, politique ou donnée existante n’a été modifié, aucune suppression ni publication effectuée.

### Matrice expérimentale

| Test | Compte | Ressource | Attendu | Obtenu et preuve | Statut |
|---|---|---|---|---|---|
| ID-A | A | Session | Identité Alfred effective | Nom Alfred Mbaïramadji visible sur dashboard | Réussi |
| ID-B | B | Session | Identité Tera Derz effective | Nom Tera Derz visible sur dashboard | Réussi |
| DASH-B | B | Dashboard initial | Aucun projet, dossier, météo, simulation d’autrui | État vide projet et simulation vérifié ; neuf lectures API propriétaires sans ligne étrangère | Réussi, avant créations B |
| DASH-A | A | Dashboard | Pas de projet B | Dashboard chargé, nom du projet B absent | Réussi |
| OWN-A | A | Projet A | Projet lisible | Titre exact du projet vérifié sur `/projects/<A>` | Réussi |
| OWN-B | B | Projet B | Projet lisible après création | Titre exact vérifié, identifiant retourné par navigation conservé | Réussi |
| CROSS-A | A | Projet B | Refus et aucune ligne | Titre « Projet inaccessible » ; API filtrée sur ID B : HTTP 200, `[]` | Réussi |
| CROSS-B | B | Projet A | Refus et aucune ligne | Titre « Projet inaccessible » ; API filtrée sur ID A : HTTP 200, `[]` | Réussi |
| LIST-A/B | A puis B | API projets | Seulement le projet du propriétaire | Une ligne chacun, identifiant exact et `owner_id` vérifiés avec leur vrai jeton | Réussi |
| API-A/B | A puis B | Neuf tables privées | Aucune ligne d’un autre propriétaire | `projects`, `study_sites`, `site_weather_datasets`, `site_reference_dossiers`, `provider_requests`, `simulations`, `simulation_results`, `project_change_history`, `project_data_fields` : chaque ligne retournée vérifiée propriétaire | Réussi, portée limitée aux lignes existantes |
| SITE-OWN-B | B | Site B | Site propre lisible | Nom visible dans la table et API : une ligne, ID et propriétaire B vérifiés | Réussi |
| SITE-OWN-A | A | Site A | Site propre lisible | Nom visible dans la table et API : une ligne, ID et propriétaire A vérifiés le 28 décembre | Réussi |
| SITE-CROSS-A | A | Site B | Site invisible | Nom absent de la liste ; API ciblée sur ID site B : HTTP 200, `[]` | Réussi |
| SITE-CROSS-B | B | Site A | Refus d’un site existant A | Nom absent de la liste B et API ciblée sur l’ID A : HTTP 200, `[]`, le 28 décembre | Réussi |
| WEATHER-A/B | A et B | Météos propres et croisées | Lecture propre puis refus croisé | Aucune météo A/B ; insertion réservée par politique à `can_write_resource`, rôle viewer insuffisant | Non testé |
| DOSSIER-A/B | A et B | Dossiers et relations | Lecture propre puis refus croisé | Aucun dossier A/B préparé ; aucun identifiant existant pouvant servir de témoin positif | Non testé |
| ADMIN | Administrateur | Exceptions de visibilité | Accès conforme aux règles | Règles relues ; aucune session administrateur exercée dans cette reprise | Non testé, inspection seulement |
| SERIALIZATION | A et B | Réponses serveur et état navigateur exhaustifs | Aucune exposition résiduelle | Refus visuels et API directe contrôlés ; aucune analyse exhaustive des réponses sérialisées ni changement d’identité dans le même onglet | Non testé exhaustivement |

Les lectures API sont réalisées avec les jetons respectifs A/B et la clé publique, jamais avec des privilèges d’audit. Les SELECT d’inventaire et de politiques restent des preuves distinctes. Sur les tables sans ressources A/B, l’absence de ligne étrangère ne prouve pas un refus croisé contre une ressource existante.

### Règles et limites

RLS relue comme activée sur les neuf tables. Politiques relues : projets/sites/simulations/résultats via `can_access(owner_id)` ; météo via authentification et `can_access` ; dossiers/requêtes fournisseur via propriétaire uniquement ; historique/champs via propriétaire et projet appartenant au même utilisateur. Aucun changement de politique n’a été exécuté. Le périmètre admin décrit dans la section 6 historique reste une inspection, pas une validation dynamique actuelle.

Une première tentative du dernier contrôle site A a rencontré la page Connexion car la session de contrôle n’était plus disponible. Elle n’a pas été comptée comme un refus du site B. Après rétablissement de la session, vérification explicite du nom Alfred et nouvelle navigation, le contrôle liste/API a réussi. Aucun délai artificiel ni assertion affaiblie n’a été utilisé.

Preuves de travail : scripts et captures sous `/tmp/browser/isolation-b`, `/tmp/browser/isolation-a`, `/tmp/browser/isolation-b-site`, `/tmp/browser/isolation-a-site` ; ces chemins temporaires ne sont pas des archives durables. Six captures ont été produites pour dashboards/projets, puis deux pour les listes de sites. Les assertions, IDs et résultats nécessaires à la décision sont consignés dans ce rapport ; aucun secret n’y figure.

### Suites restant soumises à autorisation

- Site QA Alfred autorisé et créé le 28 décembre ; aucune autre création A n’est couverte par cet accord, et son projet existant reste intact.
- Préparer des météos et dossiers A/B exige un mécanisme de création autorisé compatible avec les rôles lecteurs actuels, sans promotion ni contournement RLS. Aucune météo fictive ne doit alimenter les moteurs.
- Rejouer ensuite les témoins positifs et les refus croisés météo/dossiers, ainsi que la recette des réponses serveur et du changement de compte. Aucune validation globale ou publiée n’est acquise aujourd’hui.

## Historique de préparation — conservé pour traçabilité

Date : 25 décembre 2026 (UTC). Périmètre : audit en lecture seule de Lovable Cloud et des services de l’application.

## Reprise du 27 décembre 2026 — invitation déclarée acceptée

Joël déclare avoir accepté l’invitation et demande de reprendre les tests avec B. L’adresse B autorisée est désormais `teraderz86@gmail.com` ; elle ne correspond pas à l’ancien compte temporaire décrit dans l’audit historique ci-dessous.

Les outils et le client sont de nouveau vérifiés comme reliés à l’instance Lovable Cloud commune à l’aperçu et à la production. Deux lectures ciblées de `auth.users` (adresse exacte puis adresse normalisée par trim/lower) ne retournent aucune ligne pour B. La lecture conjointe A/B ne retourne qu’Alfred, confirmé, viewer, avec 1 projet, 0 site, 0 météo et 0 dossier.

| Vérification de reprise | Attendu | Obtenu | Preuve | Statut |
|---|---|---|---|---|
| Présence et confirmation B | Un identifiant pour l’adresse autorisée | Aucune ligne | Deux SELECT filtrés sur l’adresse B | Échoué — prérequis absent |
| Présence A | Alfred ordinaire disponible | Confirmé, viewer, 1 projet | SELECT comptes/profils/rôles et comptages propriétaires | Réussi — inventaire |
| Session B et lecture de ses ressources | Compte B effectif et données accessibles | Non exercé | Aucun identifiant B retrouvé | Non testé |
| Lectures croisées A ↔ B, routes et réseau | Refus des données de l’autre propriétaire | Non exercé | Paire indisponible | Non testé |

L’acceptation annoncée est enregistrée comme déclaration utilisateur, pas comme confirmation de la présence d’un compte dans cette application. Sa cause n’est pas établie : aucun autre compte n’est utilisé comme substitut, aucune nouvelle invitation envoyée et aucune donnée créée. Joël est invité à vérifier la présence de l’adresse dans **More → Users de ce projet**. L’isolation reste non validée.

## Conclusion exécutive

**L’isolation entre deux comptes ordinaires n’est pas validée.** La préparation révèle un seul compte ordinaire de test autorisé actuellement présent : Alfred. Le second compte temporaire précédemment autorisé n’existe plus dans les résultats de la table des comptes ni dans les profils. Le motif de cette absence n’a pas été recherché et ne peut pas être déduit.

Conformément au §1 du PROMPT 31B, les tests nécessitant ces deux comptes ont été arrêtés avant ouverture de sessions. Aucun autre compte n’a été utilisé à leur place. Aucun compte, jeu de données, rôle ou permission n’a été créé ou modifié.

Les politiques actives, les relations et les contrôles serveur ont été inspectés. Ils décrivent une séparation propriétaire/administrateur, mais cette inspection ne démontre pas le comportement croisé réel A ↔ B.

## 1. Comptes et prérequis constatés

L’autorisation antérieure du compte temporaire était limitée à « Lecture seule uniquement » (message de Joël du 6 décembre 2026). La mémoire de préparation impose des comptes QA explicitement autorisés ; un administrateur n’est pas un substitut à un deuxième utilisateur ordinaire.

| Compte candidat | Identification | Présence actuelle | Rôle | Projets | Sites `study_sites` | Météo | Dossiers de référence |
|---|---|---|---|---:|---:|---:|---:|
| A | Alfred, identifiant commençant par `8f07bfd3` | Compte et profil présents | `viewer` | 1 | 0 | 0 | 0 |
| B | Ancien compte temporaire, identifiant commençant par `8dbc0db6` | Aucun compte ni profil retourné pour cet identifiant | Aucun rôle actuel établi | 0 | 0 | 0 | 0 |

Les quatre inventaires sont des lectures privilégiées de préparation, filtrées sur les deux identifiants autorisés. **Ce ne sont pas des requêtes exécutées avec les droits d’Alfred ou de B.** Les valeurs nulles d’inventaire sont comptées comme zéro ; pour B, elles ne prouvent aucune capacité d’accès puisque le compte est absent.

La première requête d’inventaire utilisait un nom de colonne inexistant (`full_name`) et a échoué sans écriture. La requête corrigée avec `display_name` a fourni les résultats ci-dessus ; l’échec n’a pas été interprété comme une absence de compte.

## 2. Registre des vérifications de préparation

| Test | Compte utilisé | Ressource | Attendu | Obtenu | Preuve technique | Statut |
|---|---|---|---|---|---|---|
| PRE-01 | Aucun, lecture d’audit | Compte A | Identifier un compte QA ordinaire autorisé | Alfred présent, rôle viewer | SELECT filtrés sur `auth.users`, `profiles` et `user_roles` | Réussi |
| PRE-02 | Aucun, lecture d’audit | Compte B | Identifier un second compte QA ordinaire autorisé disponible | Ancien identifiant absent de `auth.users` et `profiles` | SELECT sur les deux identifiants ; seul A est retourné | Échoué — prérequis indisponible |
| PRE-03 | Aucun, lecture d’audit | Données A | Vérifier les jeux existants sans les créer | 1 projet, 0 site, 0 météo, 0 dossier | Comptages par propriétaire sur les quatre tables | Réussi — inventaire seulement |
| PRE-04 | Aucun, lecture d’audit | Données B | Vérifier les jeux existants sans les créer | 0 ligne sur les quatre tables pour cet identifiant | Même inventaire filtré | Réussi — inventaire seulement |
| PRE-05 | Aucun, lecture d’audit | RLS | Lire la configuration sans la modifier | RLS activée sur les huit tables principales inspectées | `pg_class.relrowsecurity = true` | Réussi — configuration seulement |
| PRE-06 | Aucun, lecture d’audit | Politiques et relations | Décrire les accès et liens actifs | Politiques, fonctions et clés étrangères lues | `pg_policies`, `pg_proc`, `pg_constraint` | Réussi — inspection seulement |

L’échec PRE-02 n’est pas une fuite ni une vulnérabilité démontrée : c’est un blocage de recette.

## 3. Matrice des tests applicatifs demandés

**Aucune session A ou B n’a été ouverte pendant cette intervention.** Les preuves suivantes expliquent la non-exécution ; elles ne sont pas des réponses de l’API sous les comptes concernés.

| Test | Compte utilisé/prévu | Ressource | Résultat attendu | Résultat obtenu | Preuve technique / motif | Statut |
|---|---|---|---|---|---|---|
| ISO-A01 | A prévu, non connecté | Dashboard | Uniquement ses données privées et le référentiel partagé | Non exercé | PRE-02 : paire indisponible | Non testé |
| ISO-A02 | A prévu, non connecté | Son projet | Projet propre lisible | Non exercé | Projet présent à l’inventaire, pas de session applicative | Non testé |
| ISO-A03 | A prévu, non connecté | Ses sites et dossiers | Ses données présentes lisibles | Non exercé | Aucun site ni dossier A existant | Non testé |
| ISO-A04 | A prévu, non connecté | Ses fiches météo | Ses fiches présentes lisibles | Non exercé | Aucune fiche A existante | Non testé |
| ISO-A05 | A prévu, non connecté | Projet de B, route directe et API | Refus ou zéro ligne, aucun contenu B | Non exercé | Compte B absent et aucun projet B | Non testé |
| ISO-A06 | A prévu, non connecté | Site et dossier de B, routes et API | Refus ou zéro ligne, aucun contenu B | Non exercé | Aucun jeu B disponible | Non testé |
| ISO-A07 | A prévu, non connecté | Météo de B et données liées | Refus ou zéro ligne, aucun contenu B | Non exercé | Aucun jeu B disponible | Non testé |
| ISO-B01 | B prévu, non connecté | Dashboard | Uniquement ses données privées et le référentiel partagé | Non exercé | Compte B absent | Non testé |
| ISO-B02 | B prévu, non connecté | Ses projets | Projets propres lisibles | Non exercé | Compte B absent et aucun projet B | Non testé |
| ISO-B03 | B prévu, non connecté | Ses sites et dossiers | Ses données présentes lisibles | Non exercé | Compte B absent et aucun jeu B | Non testé |
| ISO-B04 | B prévu, non connecté | Ses fiches météo | Ses fiches présentes lisibles | Non exercé | Compte B absent et aucun jeu B | Non testé |
| ISO-B05 | B prévu, non connecté | Projet de A, route directe et API | Refus ou zéro ligne, aucun contenu A | Non exercé | Impossible de connecter B | Non testé |
| ISO-B06 | B prévu, non connecté | Site et dossier de A, routes et API | Refus ou zéro ligne, aucun contenu A | Non exercé | Impossible de connecter B ; aucun site/dossier A | Non testé |
| ISO-B07 | B prévu, non connecté | Météo de A et données liées | Refus ou zéro ligne, aucun contenu A | Non exercé | Impossible de connecter B ; aucune météo A | Non testé |
| ISO-N01 | A et B prévus | Réponses réseau, données sérialisées et contenu navigateur | Aucun identifiant ou contenu privé de l’autre compte | Non exercé | Pas de navigation ni de requête authentifiée croisée | Non testé |
| ADM-01 | Administrateur prévu, non connecté | Visibilité globale et exceptions privées | Accès conforme aux règles décrites ci-dessous | Règles lues uniquement | Aucun parcours administrateur rejoué | Non testé |

Les essais Alfred → Joël du PROMPT 31 restent des preuves historiques distinctes. Ils n’ont pas été rejoués ici et ne valident pas deux propriétaires ordinaires.

## 4. Politiques RLS actives

RLS activée sur `projects`, `study_sites`, `site_weather_datasets`, `site_reference_dossiers`, `provider_requests`, `simulations`, `simulation_results`, `project_change_history`. `relforcerowsecurity` est faux : cela ne signifie pas que RLS est désactivée, et une lecture privilégiée d’audit n’est pas équivalente à une lecture utilisateur.

| Tables / politique | Règle de lecture constatée | Portée |
|---|---|---|
| `projects_access`, `study_sites_access` | `app_private.can_access(owner_id)` | Propriétaire ou administrateur |
| `weather_read` | `auth.uid() IS NOT NULL AND app_private.can_access(owner_id)` | Propriétaire ou administrateur authentifié |
| `site_reference_dossiers_read`, `provider_requests_read` | `owner_id = auth.uid()` | Propriétaire uniquement, pas de dérogation admin |
| `simulations_access`, `simulation_results_access` | `app_private.can_access(owner_id)` | Propriétaire ou administrateur |
| Historique, champs et pré-analyses de projet | Propriétaire de la ligne et projet dont `owner_id = auth.uid()` | Propriétaire uniquement |
| Profils et rôles | `id = auth.uid()` / `user_id = auth.uid()` | Informations du compte lui-même |

Fonctions effectivement lues :
- `can_access` : `auth.uid() = _owner_id OR has_role(auth.uid(), 'admin')`.
- `has_role` : vérification de la présence du rôle demandé dans `public.user_roles`.
- `can_write_resource` : administrateur, ou propriétaire disposant du rôle ingénieur.

Ces fonctions sont `SECURITY DEFINER`, avec `search_path` fixé à `public`. Aucune politique, fonction, permission ou attribution de rôle n’a été changée. Les tests d’écriture sont exclus ; une politique `ALL` lue ici ne démontre pas à elle seule les privilèges SQL effectifs d’écriture.

## 5. Relations et services concernés

### Relations confirmées

- Projet → localité ; site → localité.
- Météo → site et localité.
- Dossier de référence → site, météo, requête PVGIS et requête NASA.
- Historique et champs structurés → projet.
- Simulation → projet, localité et demande ; résultat → simulation.

Les clés étrangères garantissent l’existence de la référence, **pas à elles seules l’égalité des propriétaires**. La lecture dépend encore des politiques de chaque table. Aucune tentative d’association ni modification de lien n’a été effectuée.

### Contrôles serveur lus

| Service | Preuve de code | Limite de la preuve |
|---|---|---|
| Authentification commune | `src/integrations/supabase/auth-middleware.ts` exige un Bearer, vérifie les claims et transmet le jeton utilisateur au client de données | Inspection ; aucun jeton A/B exercé |
| Dashboard | `src/lib/dashboard.functions.ts`, `getDashboardSummary` utilise ce client authentifié ; dossiers et requêtes fournisseur filtrés aussi sur le compte | Inspection ; aucun contenu réseau capturé |
| Projets | `src/lib/projects.functions.ts`, `listProjects` et `loadProjectRecord` lisent projet et relations avec le client utilisateur ; projet absent → erreur | Inspection ; aucun accès croisé réel |
| Sites | `src/lib/geography.functions.ts`, liste des sites sous authentification et RLS | Inspection ; aucune route A/B ouverte |
| Dossiers | `src/lib/site-reference.functions.ts`, `getSiteDossier` appelle `readDossier` ; `src/lib/site-reference.server.ts` filtre dossier et requêtes par propriétaire | Inspection ; pas de preuve dynamique |
| Météo | `src/lib/weather.functions.ts`, `listWeather` / `getWeather` lisent sous droits utilisateur ; détails et relations soumis à RLS | Inspection ; aucune réponse de détail A/B capturée |

Les chemins de création privilégiés existants n’ont pas été appelés. Aucun fournisseur externe ni moteur scientifique n’a été sollicité.

## 6. Administrateur : périmètre distinct

Un rôle administrateur existe actuellement (identifiant commençant par `ae0ae005`, compte de Joël identifié dans le rapport précédent). Le rôle a été lu, pas modifié.

Selon les politiques inspectées :
- **Visibilité globale admin** : projets, sites `study_sites`, fiches météo, simulations et résultats, via `can_access`.
- **Vie privée sans exception admin dans ces règles** : dossiers de référence, requêtes fournisseur, historique, champs structurés et pré-analyses appartenant à d’autres propriétaires ; profils/rôles des autres comptes via leurs politiques de lecture propre.
- **Dashboard admin** : les projets, météos et simulations peuvent couvrir tous les comptes ; les dossiers et requêtes restent filtrés sur l’administrateur connecté. Le code renvoie `mine` pour distinguer la part personnelle et retire `owner_id` des lignes météo/projet/simulation concernées avant leur retour.
- **Référentiel partagé** : à distinguer des sites privés. Les politiques du catalogue territorial n’ont pas été réauditées dans ce contrôle ciblé ; le caractère partagé est décrit dans le rapport PROMPT 31, pas revalidé ici.

Cette portée est une conclusion de lecture des règles et du code, non une vérification de l’affichage ou des réponses réseau administrateur aujourd’hui.

## 7. Prérequis précis avant reprise

1. Désigner un second compte QA ordinaire **actuellement existant** et autoriser explicitement son usage en lecture pour cet audit. Ne pas choisir un client réel sans son autorisation, ni le compte administrateur.
2. Fournir ou faire préparer dans une phase séparément autorisée les jeux distincts A et B : projet, site, fiche météo et dossier, avec leurs identifiants et liens. Alfred n’a actuellement qu’un projet.
3. Maintenir les rôles actuels pour l’audit. Le rôle viewer permet la recette de lecture de données existantes ; l’audit n’exige pas de promouvoir les comptes. Si leur préparation nécessite des droits supplémentaires, cette décision est séparée et ne fait pas partie du présent mandat.
4. Confirmer l’accès aux deux sessions. Effectuer ensuite les lectures propres, les routes directes croisées et les requêtes de données avec les vrais jetons respectifs, sans les conserver dans le rapport.
5. Contrôler aussi les réponses des fonctions serveur, les données initiales sérialisées et le navigateur : un refus visuel seul ne suffit pas. Vérifier que chaque ressource existe et s’ouvre sous son propriétaire avant d’utiliser son identifiant dans un test de refus.

## 8. Niveau de confiance et décision

**Confiance documentaire** : règles d’accès et contrôles des principaux services directement inspectés le 25/12/2026 ; séparation propriétaire/admin explicite et exceptions documentées.

**Confiance expérimentale A ↔ B** : non établie. Zéro test applicatif croisé exécuté dans cette intervention. Aucune affirmation d’absence générale de fuite, de conformité globale ou de validation finale multi-comptes n’est justifiée.

Décision : **recette bloquée par les comptes et jeux de test manquants ; rapport soumis à validation de Joël**. Aucun changement applicatif, aucune suppression, aucune modification de données existantes, de RLS, de rôle ou de moteur ; aucune publication. Seuls ce rapport et la feuille de route ont été enregistrés.
