# Feuille de route

## PHASE 32B — fiabilisation géographique contrôlée
- [ ] Lot A : snapshots météo, contrôles spatiaux PVGIS/NASA/cache, non-substitution PV et tests ; sans modifier anciens relevés, moteurs ou permissions.
- [ ] Lot B : diagnostic administratif et filtre avant pagination, sans nouvelle association ni import Cotonou non autorisé.
- [ ] Lot C : décision d’usage, source effective et préparation des exports, sans validation terrain fictive.
- [ ] Documents des trois lots et régressions ; validation par Joël avant phase 33, aucune publication.

## Fichiers pour essais utilisateur — 30/12/2026
- [x] CSV météo NASA POWER Dapaong 2023 (8 760 h), CSV PV avec conversion horaire explicite, aperçu et fichiers négatifs préparés ; guide navigateur, hypothèses PV et coûts vierges, aucune écriture métier.
- [x] Lecteurs météo/PV existants : 8 760 h, 0 manquant, 0 trou ; DNI absent refusé, valeur absente conservée. Archive de 12 fichiers et empreintes vérifiées ; aucune simulation lancée, disponibilité moteur et essais utilisateur non vérifiés.

## PHASE 32 — audit de fiabilité géographique (28–29/12/2026)
- [x] Architecture, données réelles, sources, cartes, coordonnées fournisseurs, moteurs et exports inspectés en lecture seule ; cinq lieux et filtre Dapaong/Togo exercés sans récupération externe ni écriture métier.
- [x] 56 tests existants réussis ; rapport AUDIT_FIABILITE_GEOGRAPHIQUE_PHASE32.md livré avec douze sections, anomalies G01–G08, précision et limites distinguées. Aucune correction, migration ou publication.
- [ ] PHASE 33 : attend validation du rapport et des critères de précision/preuves géographiques par Joël ; aucune modification autorisée à ce stade.

## PROMPT 31C — environnement QA (25/12/2026)
- [x] Instance partagée aperçu/production, compte Alfred et politiques vérifiés ; ENVIRONNEMENT_TEST_MULTI_COMPTES.md livré, aucune création.
- [x] Joël autorise explicitement le compte B et ses données QA dans l’instance de production le 26/12/2026 ; Alfred reste inchangé.
- [x] Adresse B fournie : teraderz86@gmail.com, distincte du compte Alfred et absente des comptes à la vérification du 26/12.
- [x] B confirmé retrouvé ; sessions A/B exercées, projet/site QA B créés par leurs formulaires sous B et propriétaires vérifiés ; aucun rôle ni donnée Alfred modifié.
- [x] Site QA A autorisé le 28/12, créé par le formulaire connecté Alfred et relu ; aucune donnée existante ni rôle modifié.
- [ ] Préparation complète : météos/dossiers A/B attendent une autorisation et un mécanisme compatible avec les rôles lecteurs, sans promotion ni contournement.

## PROMPT 31B — test final d’isolation (25/12/2026)
- [x] Prérequis, politiques RLS, relations et contrôles serveur inspectés sans mutation ; TEST_FINAL_ISOLATION_MULTI_COMPTES.md livré.
- [x] Projets A ↔ B : lectures propres et refus croisés à l’écran/API réussis ; site B lisible sous B et invisible sous A ; neuf tables privées contrôlées sous chaque session sans ligne étrangère. Rapport actualisé.
- [x] Sites A ↔ B : témoins propres et refus croisés en liste/API vérifiés sous chaque identité le 28/12 ; rapport actualisé.
- [ ] Validation complète : météo/dossiers A/B absents ; attend préparation autorisée. Réponses sérialisées exhaustives, changement de compte, parcours admin et site publié non vérifiés dans cette reprise.

## PROMPT 31 — validation multi-comptes (22–24/12/2026)
- [x] Modèle d’accès audité ; isolation Alfred → Joël vérifiée (données et 7 adresses) ; libellés administrateur, homonymes, contrastes, zones cliquables ; VALIDATION_MULTI_COMPTES_DASHBOARD.md.
- [ ] En attente de Joël : second compte ingénieur de test, visibilité des dossiers par l’administrateur, affichage de la note PVGIS, bouton d’import démographique, publication.

## PROMPT 30 — QA du tableau de bord (19–21/12/2026)
- [x] 52 clics, données comparées à la base, 1440/768/390/320 px, états chargement/erreur ; 7 corrections d’interface ; QA_VALIDATION_DASHBOARD_ULTRAPRO.md.
- [ ] En attente de Joël : anomalies A1–A9 (vue administrateur, note PVGIS figée, contrastes, zones cliquables), état vide et isolation à deux comptes, publication.

## PROMPT 29 — refonte UltraPro du tableau de bord
- [x] Accueil, recherche avec exemples, KPI avec chargement/erreur, sites + carte, météo, état des études, couverture, bandeau scientifique, profil dans la navigation ; REFONTE_ULTRAPRO_DASHBOARD.md.
- [x] Image de référence reçue le 13/12 : mise en page alignée, écarts documentés.
- [ ] En attente : état vide et isolation A/B en navigateur, publication décidée par Joël.

## PROMPT 28 — centre de pilotage
- [x] Centre de pilotage : en-tête, recherche, 5 indicateurs, sites, météo, état des études, activité, couverture territoriale.
- [x] 13 tests, navigateur 1280/820/390 px ; IMPLEMENTATION_DASHBOARD_ENERGIE.md.
- [ ] En attente : isolation A/B ordinaire, dossiers sur la carte, publication décidée par Joël.

## PROMPT 27 — fiabilisation géographique
- [x] Auditer recherche, fournisseurs, dossiers, sites, météo, coordonnées et politiques actives avant modification.
- [x] Distinguer acquisition et confirmation ; carte déplaçable, GPS facultatif, précision explicite et versions sans modifier les anciens dossiers.
- [x] Tests règles (45 TS) et parcours lecture seule ; GEOLOCALISATION_SITES_ETUDES.md rédigé.
- [ ] Recette d’enregistrement/relecture et isolation A/B complète bloquées : Joël confirme la lecture seule pour le compte temporaire le 06/12 ; refus d’accès au dossier de Joël vérifié sous Alfred et sous le compte temporaire, pas de jeux privés A/B créés ni de droit modifié.

## Tests isolés PVGIS autorisés par Joël — 04/12/2026
- [x] Construire une méthode candidate hors application séparant intervalles énergétiques UTC et instants solaires ; valeurs et provenance conservées sur six réponses publiques identiques à la campagne précédente.
- [x] Tester offsets, bords annuels, météo non solaire, géométrie synthétique et régressions PV/batterie sans raccorder de données PVGIS aux moteurs ; 280 Python et 62 TS ciblés réussis.
- [x] Rédiger TESTS_ISOLES_HORLOGES_PVGIS.md et PVGIS_ISOLATED_CLOCK_EVIDENCE.json ; aucune publication ni validation scientifique implicite.
- [ ] Phase suivante hors autorisation actuelle : critères scientifiques, représentation horaire SARAH/ERA5 et données d’installation/demande à approuver avant adaptation du contrat ou raccordement.

## PROMPT 26 — audit temporel PVGIS (01/12/2026)
- [x] Examiner six réponses réelles sur quatre localités/deux fenêtres supplémentaires et la documentation PVGIS 5.3 ; distinguer instant satellite, fuseau et intervalle ; binaire PySAM 7.1.1.post1 sondé uniquement sur fixture NREL.
- [x] Ajouter 6 cas TS et 13 cas Python d’audit ; 62 TS ciblés et 258 Python réussis, sans modification des moteurs, données originales, simulations ou permissions.
- [x] Livrer VALIDATION_ALIGNEMENT_TEMPOREL_PVGIS.md et PVGIS_TEMPORAL_AUDIT_EVIDENCE.json avec preuves, méthodes comparées et limites ; aucun raccordement ni publication.
- [x] Prochaine phase isolée autorisée par Joël le 04/12/2026 ; accord limité aux tests, sans raccordement ni publication. Critères d’acceptation scientifique et intégration restent à valider ; années réelles bissextiles intactes.

## PROMPT 25 — référentiel automatique de site (26/11/2026)
- [x] Auditer calendriers PV/batterie et fournisseurs ; conserver les années bissextiles brutes sans stratégie scientifique inventée.
- [x] Recherche géographique, adaptateurs PVGIS/NASA côté serveur, cache/quota et dossier de site traçable ; préserver les permissions existantes.
- [x] Préparer le passage aux fiches météo/PV existantes sans calcul automatique ni validation scientifique implicite.
- [x] Tests (56 TS ciblés, 245 Python) et recette Dapaong ; quatre rapports livrés.
- [ ] Raccord PV réel : convention temporelle PVGIS/PVWatts à valider par Joël ; isolation multi-comptes non testée.

## PROMPT 24 — audit stratégique demandé le 23/11/2026
- [x] Auditer les écarts des modules, données et moteurs sans modification fonctionnelle, migration, import ni configuration.
- [x] Vérifier les sources et limites de couverture africaine ; concevoir adaptateurs, dossier de site et parcours automatisé.
- [x] Livrer les cinq documents demandés (python-engine/docs).
- [ ] Implémentation : en attente de validation du plan et des 8 décisions de Joël.

## Analyse économique Python demandée le 20/11/2026
- [x] Porter LCOE, flux, VAN, TRI, retours et sensibilité dans le moteur Python v1.0.0 avec les conventions actuelles ; Render annonce cette version disponible.
- [x] Raccorder les écrans financiers et le projet ; coûts explicites, références datées et confirmation requis, aucune valeur par défaut ni calcul local de secours ; production liée relue côté serveur sous droits utilisateur.
- [x] Conserver les instantanés et résultats ; 74 tests TS ciblés et 245 tests Python réussis. Parcours connecté QA fictif LCOE/flux/sensibilité via Render, sauvegarde et relecture en session neuve vérifiés. Rapport VALIDATION_FINANCE_PYTHON.md. Validation avec devis réels, données de terrain, isolation multi-comptes et recette publiée non effectuées.

## Guide pratique demandé le 16/11/2026
- [x] Guide professionnel livré : PDF de 13 pages avec sommaire cliquable, parcours PV/batterie et autres moteurs, données/unités/sources et limites ; classeur vierge de 8 feuilles. Toutes les pages et feuilles rendues et inspectées ; sommaire, en-têtes CSV et absence de données inventées vérifiés. Source conservée dans python-engine/docs/GUIDE_PRATIQUE_SIMULATIONS.md ; aucune modification applicative ni nouvelle simulation.

## Audit demandé le 15/11/2026
- [x] Auditer les systèmes hybrides, l’optimisation et l’analyse économique ; rapport `python-engine/docs/AUDIT_HYBRIDE_OPTIMISATION_ECONOMIE_2026-11.md`, inspection du code et des droits actifs, 466 tests TypeScript et 225 Python réussis ; aucune modification fonctionnelle ni donnée écrite.
- [ ] Extensions et corrections identifiées : attendre l’approbation explicite du rapport ; données réelles et validation scientifique de Joël nécessaires. Isolation multi-comptes et parcours publiés non validés par cet audit.

## Terminé (17/10/2026)
- [x] Moteur batterie « réservoir + rendements » dans python-engine (39 tests, bilan énergétique contrôlé)
- [x] Raccordement batterie à Simulations (contrat TS, runBatterySimulation, formulaire avec PV simulé + demande CSV)
- [x] Fiche projet : hypothèses financières (CAPEX, OPEX, durée, taux, dégradation, remplacements) + LCOE affiché + historique
- [x] Page Analyse financière pré-remplie avec les hypothèses du projet (?project=...)
- [x] Liaison LCOE ↔ simulation existante (production année 1 = annual_ac_energy enregistrée, jamais recalculée)

## En attente (bloquant externe)
- Exécution E2E PV et batterie : Render est en ligne et SCIENTIFIC_ENGINE_URL/KEY sont enregistrés depuis le 22/10/2026, mais ENGINE_SHARED_KEY reste à configurer côté Render ; aucune simulation PV terminée n’existe pour tester la liaison production → LCOE.

## En cours
- [x] PROMPT 21.1 — fiabilité démographique (09/11/2026) : audit (aucune API en direct ; import statique GeoNames du 05/10/2026 ; aucune population nationale), sources vérifiées (ANStat 33 293 101 en 2026, projection ; Banque mondiale 32 711 547 en 2025), migration additive 0026 (traçabilité population pays), page Pays avec année/source/méthode et avertissements, libellés des sommes de localités clarifiés ; 456 tests TS, typage OK, vérification navigateur OK ; VALIDATION_TERRITORIES.md rédigé. Restent : données régionales/départementales absentes (RGPH 2021 à importer si fourni), populations des autres pays non renseignées.
- [x] PROMPT 21 — recette générale (08/11/2026) : RAPPORT_RECETTE_GENERALE.md rédigé ; 447 tests TS + 225 Python, typage et build OK ; 9 parcours métier navigateur vérifiés sous compte admin sans erreur ; Render en ligne et authentifié (5 moteurs) ; 9 objets orphelins de test inventoriés (non supprimés) ; décision : prêt pour démonstration contrôlée. Restent : validation scientifique de Joël, isolation multi-comptes (second compte QA à désigner), version publiée et DNS non contrôlés, données réelles absentes.
- [x] PROMPT 20 — module d'importation (08/11/2026) : dépôt privé PDF/XLSX/CSV/DOCX avec progression, classification 14 catégories, extraction déterministe (tableaux, texte PDF/DOCX, signal OCR), corrections humaines, validation ingénieur/admin, historique par trigger, filtres et retour conservé ; migrations 0024+0025 additives ; 447 tests TS, build OK, parcours navigateur complet vérifié sous compte admin ; limites et non-implémentés dans python-engine/docs/VALIDATION_IMPORTS.md.
- [x] PROMPT 19.2 — préparation dans VALIDATION_INTERFACES.md : cinq comptes/rôles et historique inspectés, politiques/droits actifs relus, matrices ISO-01–10 et PROD-01–07, procédure d’invitation et preuves attendues ; sondages publics app/health HTTP 200, auth moteur configurée ; aucun changement applicatif, compte/donnée, permission, migration ou publication.
- [ ] PROMPT 19.2 — exécution finale : paire A/B non administratrice à désigner et sessions à autoriser, jeux privés A/B absents, révision/connexion publiées non vérifiées ; isolation et version publiée complète NON VALIDÉES. Tout calcul/création QA requiert une phase séparément autorisée.
- [x] Révision générale du moteur (03/11/2026) — audit A–H livré dans AUDIT_MOTEUR_SCIENTIFIQUE.md ; 225 Python + 435 TS réussis, santé Render 200/auth configurée, résultat batterie QA relu ; aucun nouveau calcul, code ou secret modifié.
- [x] Révision générale — étape 1 approuvée : périmètres communs Simulations/Technologies, descriptions biomasse/CSP et calculs finance/optimisation distincts de Python ; cinq formulaires et résultat batterie QA ouverts, 435 tests, build OK, aucune erreur navigateur. Rapport AUDIT_MOTEUR_SCIENTIFIQUE.md.
- [ ] Révision générale — étapes 2–6 : hors approbation de l’étape 1 ; prérequis modèles/données/validation de Joël avant extensions scientifiques, second compte QA autorisé avant isolation.
- [x] PROMPT 19.1 — règles actives inspectées, compteurs cohérents, retour batterie corrigé et testé, retours solaire/éolien/simulation et refus anonyme vérifiés ; 435 tests, build OK ; rapport VALIDATION_INTERFACES.md ; aucune politique, donnée ou moteur modifié.
- [ ] PROMPT 19.1 — isolation multi-comptes et changement d’identité externe : second compte QA non désigné/autorisé ; retour biomasse bloqué par aucune fiche ; version publiée non vérifiée. Risque de cache résiduel et neuf avertissements linter documentés, durcissement éventuel à examiner avant toute migration.
- [x] PROMPT 19 — compteurs communs Ressources/Technologies, liens et statuts distincts, configurations projet, météo séparée, retours avec filtres ; 434 tests réussis, build OK, navigateur connecté ordinateur/mobile sans erreur ; VALIDATION_INTERFACES.md. Aucune donnée, formule ou secret modifié.
- [ ] PROMPT 19 — isolation multi-comptes/rôles et version publiée : comptes QA autorisés supplémentaires et publication non demandée ; vérifications locales QA seulement, pas de validation scientifique.
- [x] PROMPT 17 OPTIMISATION : audit, V1 énumération de 1–12 calculs batterie enregistrés (ENS kWh, bornes, mêmes PV/demande et policies SOC explicites), problème dans enveloppe existante, runs complets en INSERT simulations, contrôles serveur et UI ; 384 TS + 225 Python, build OK, refus sans données sous admin Joël ; VALIDATION_OPTIMIZATION.md.
- [ ] PROMPT 17 OPTIMISATION : exécution/sauvegarde/relecture avec vrais candidats et isolation deux comptes (bloqué : zéro simulation/résultat, Render auth_configured=false, provenance PV historique/site nécessaire, second compte QA autorisé) ; validation scientifique et nouvelles recherches physiques/multicritère non effectuées.
- [x] PROMPT 16 SCÉNARIOS COMPARATIFS (22/10/2026) : audit, tableau multi-scénarios contrôlé au serveur, objectif/période/sélection dans l'enveloppe existante, références anciennes rechargées à la lecture et données invalides identifiables ; 346 TS + 225 Python, création de deux préparations sans chiffres et sauvegarde/relecture de leur sélection sous admin Joël, navigateur sans erreur ; rapport VALIDATION_SCENARIOS.md.
- [ ] PROMPT 16 SCÉNARIOS : tableau numérique alimenté par calculs hébergés et isolation réelle deux comptes (bloqué : Render auth_configured=false actualisé, aucun résultat enregistré, second compte QA explicitement autorisé nécessaire) ; orchestration C reste indisponible jusqu'à validation scientifique.
- [x] Demande de 08:44 UTC du 22/10/2026 : rôle administrateur de Joël confirmé sans changement de permissions ; SCIENTIFIC_ENGINE_URL et SCIENTIFIC_ENGINE_KEY enregistrés via stockage sécurisé ; identité publique et ENGINE_ENV=production configurés côté Render, déploiement relancé ; application connectée au service et trois formulaires consultés sous ce compte.
- [ ] Demande de 08:44 UTC du 22/10/2026 : finaliser la clé commune côté Render puis calcul → sauvegarde → relecture (bloqué : health production répond auth_configured=false après relance ; utilisateur doit enregistrer la même valeur dans ENGINE_SHARED_KEY via Render puis déployer ; aucune fiche biomasse validée, aucun PV terminé ; aucune réussite de calcul déclarée).
- [x] Demande du 22/10/2026 : données QA synthétiques enregistrées et validées via les actions dédiées (compte admin Joël) — localité « Localité QA Synthétique » (fd268644), site « Site QA Synthétique » (2fc174a8), projet « Vérification PV Site Test » lié à la localité, fiche éolienne validée (d2c0ca78), jeu météo horaire 168 h validé (12107cec), fiche batterie validée (c358cc5c), configuration stockage 4 modules validée avec instantané cohérent (584df97a), demande horaire QA validée (3e35bdaa) ; historiques d'audit présents ; toutes les valeurs sont fictives et étiquetées « QA synthétique », jamais présentées comme des mesures réelles.
- [x] Demande du 22/10/2026 : Render relancé avec PYTHON_VERSION=3.12.7 et cache nettoyé ; commande générique gunicorn remplacée par uvicorn app.main:app et contrôle /api/v1/health ; déploiement live à 08:38:49 UTC, Python 3.12.7 confirmé par les journaux, health et capabilities HTTP 200, moteurs PV/éolien/biomasse/batterie chargés ; deux contrôles de cohérence runtime exécutés avec succès.
- [ ] Demande du 22/10/2026 : calcul → sauvegarde → consultation éolien, primaire biomasse et batterie (blocages actualisés dans la demande de 08:44 UTC ci-dessus). Connexion Render utilisable pour les actions ponctuelles, mais liaison au projet refusée car son propriétaire n’a pas accès ; ne pas contourner ce partage.
- [x] Correction installation Render du 21/10/2026 : Python 3.14 sans wheel PySAM ; version 3.12.7 fixée dans le dépôt et le moteur, téléchargement du wheel Linux CPython 3.12 vérifié, consignes de relance ajoutées ; déploiement hébergé à confirmer par son nouveau journal
- [x] PROMPT 14 HYBRIDE : audit, préparation A sauvegardée/relue avec historique, comparaison B des résultats individuels sans agrégation, permissions serveur/base, tests et VALIDATION_HYBRID.md ; C explicitement indisponible
- [ ] PROMPT 14 HYBRIDE : B alimenté par de vrais résultats, isolation entre deux comptes et C coordonné (bloqué : résultats individuels absents, comptes QA autorisés, service configuré, contrat de dispatch et validation scientifique Joël nécessaires)
- [x] PROMPT 14 : audit service/connexion/RLS/privilèges, documentation DEPLOYMENT_READINESS.md et README corrigé ; 220 Python + 280 TypeScript réussis, état non configuré vérifié avec session réelle ; aucun déploiement, secret, formule ou donnée modifié
- [ ] PROMPT 14 : pilote et validation hébergée, pannes/rollback et isolation A/B (bloqué : accord de déploiement/coût Render, service et secrets absents, comptes QA explicitement autorisés et données synthétiques compatibles à fournir ; cible Python 3.12.7 à vérifier avant promotion)
- [x] PROMPT 13.1 : limites et bilans batterie, JSON, service local authentifié, refus réel de configuration inexistante et accès anonyme 403 vérifiés ; 220 Python et 280 TypeScript réussis, aucune donnée créée ; rapport ajouté à VALIDATION_BATTERY.md
- [ ] PROMPT 13.1 : chaîne batterie hébergée et comparaison calcul/base/UI (bloqué : service absent, aucune fiche/configuration ni PV terminé, demande compatible manquante) ; isolation croisée réelle (bloqué : deux comptes de test explicitement autorisés et fixtures isolées manquants)
- [x] PROMPT 13 : audit et corrections sûres stockage A/C, contrats, sources serveur, snapshots conservés, interface SOC/ENS et VALIDATION_BATTERY.md ; 215 Python et 278 TypeScript réussis, service local authentifié et refus navigateur vérifiés
- [ ] PROMPT 13 : parcours batterie réel hébergé sauvegarde/consultation et échecs (bloqué : service configuré, configuration validée, PV terminé et demande documentée du même projet nécessaires) ; autonomie et politique de pointe restent à valider par Joël
- [x] PROMPT 12 : audit données/RPC/intégration et VALIDATION_BIOMASS.md ; 172 tests Python et 222 TypeScript existants réussis, aucune fiche biomasse en base, aucun moteur modifié
- [x] PROMPT 12 : V1 primaire approuvée et intégrée (moteur isolé, sélection serveur, instantanés, formulaire/résultats, aucune fraction/conversion supposée) ; 201 Python et 248 TypeScript réussis, service local authentifié et navigateur connecté vérifiés, build OK
- [ ] PROMPT 12 : premier bilan réel hébergé calcul → sauvegarde → consultation et échecs de persistance (bloqué : service configuré et vraie fiche biomasse documentée/validée à fournir ; validation physique Joël restante)
- [x] PROMPT 11.1 : audit ciblé et corrections durées/unités, géométrie, sources/limites, intégrité et lectures ; 172 Python + 222 TypeScript réussis, navigateur connecté et service local authentifié vérifiés ; PV/CSP et données inchangés
- [ ] PROMPT 11.1 : premier calcul réel hébergé et persistance/échecs de sauvegarde (bloqué : service configuré, météo validée et courbe compatible à fournir ; Render NON TESTÉ)
- [x] PROMPT 11 : audit réel et conception A/B/C consignés dans VALIDATION_WIND.md ; 116 tests Python et 175 TypeScript existants réexécutés ; catalogue 24 fiches, aucune validée et aucune série enregistrée
- [x] PROMPT 11 : conventions V1 validées ; moteur A/B/C, sélection météo serveur et snapshots, onglet/résultats intégrés ; 165 Python + 204 TypeScript réussis, service local avec identité réelle et formulaire connecté vérifiés ; pas de migration ni moteur PV/CSP modifié
- [ ] PROMPT 11 : parcours hébergé calcul → sauvegarde → consultation (bloqué : service non configuré, données météo validées et courbe documentée compatibles à fournir) ; validation physique finale à confirmer par Joël
- [x] PROMPT 10.1 : conformité CSP contrôlée, défauts de séries/réponses corrigés et limites affichées ; 116 tests Python + 175 TypeScript et service local/navigateur réexécutés, aucune donnée fictive en base ; Render/persistance hébergée restent bloqués comme PROMPT 10
- [x] PROMPT 10 : audit, choix Joël bilan thermique limité, moteur/contrat séparés, onglet CSP, provenance figée et tests exécutés ; dossier de validation complété
- [ ] PROMPT 10 : parcours CSP hébergé avec persistance réelle (bloqué : service Python non configuré, aucun jeu météo validé disponible ; paramètres et validation scientifique Joël à fournir)
- [x] PROMPT 9 : audit PV, corrections dates/payload/réponses/persistance et écritures directes ; 66 tests Python + 147 frontend, service local authentifié et aperçu en échec honnête vérifiés ; documentation de mise en service complétée
- [x] PROMPT A1 : module biomasse finalisé (garde de validation stricte, 20 tests vitest, écritures compensées, voie générique fermée, sélecteur projet aligné sur le RPC)
- [x] PROMPT A2 : module demande finalisé (33 tests vitest, validations serveur renforcées, cohérence site/localité, contrôle de rôle à la suppression, politique RLS équipements corrigée, parcours navigateur vérifié)
- [x] PROMPT 15 (22/10/2026) : audit global livré — 4 défauts démontrés corrigés (simulation d'un autre site bloquée au serveur, références au-delà des 100 dernières simulations rechargées par identifiants, enveloppes illisibles signalées, associations réinitialisées au changement de site) ; 317 tests TS + 225 Python réussis ; VALIDATION_SCENARIOS.md en 13 points ; service hébergé toujours bloqué sur ENGINE_SHARED_KEY côté Render.
- [x] PROMPT 16 (22/10/2026) : audit Render livré — service hébergé joignable (health/capabilities 200, 5 moteurs) mais auth_configured=false ; rejets d'authentification vérifiés (503 échec fermé) ; 225 tests Python, 317 TS, tsgo propre, build OK ; DEPLOYMENT_RENDER.md avec tableau de statut. Bloqué : ENGINE_SHARED_KEY + SUPABASE_URL + SUPABASE_PUBLISHABLE_KEY à renseigner dans Render, puis calculs de bout en bout et isolation deux comptes.

- [x] Authentification Render configurée et vérifiée (22/10) ; calcul éolien A QA sauvegardé et relu.
- [ ] PV QA : bloqué — la météo QA couvre 168 h, le moteur PV exige 8 760 h.
- [ ] Batterie QA : bloquée — PV terminé requis + demande QA validée alignée sur les mêmes heures (demande actuellement non vérifiée).

- [x] Tableau multi-scénarios PV/Batterie sur la page Simulations (couverture, autoconsommation, ENS enregistrées ; PV seul = non calculé) — 4 tests
- [ ] Remplacer les paramètres PV QA inventés par les vraies données du site — EN ATTENTE des valeurs de Joël
- [x] 29/10/2026 — vérifier les données disponibles et le tableau PV/Batterie sous le compte demandeur ; 40 tests financiers/comparaison réussis, lien batterie rouvert ; revue documentaire PROMPT 18.2, aucune migration ni donnée modifiée.
- [ ] 29/10/2026 — relancer finance/PV et compléter la comparaison financière : bloqué par les paramètres PV réels et leurs sources, la confirmation de l'emploi de météo synthétique ou une année réelle, et les hypothèses de recettes/coûts détaillées ; la persistance reste une proposition à approuver.

## Tableau de bord — 08/12/2026
- [x] Ajouter dossiers, météo, positions à confirmer et états des simulations sans modifier moteurs ni données.
- [x] 12 tests réussis ; session Joël en lecture seule : 1 dossier, 3 fiches météo, 5 simulations, 1 position à confirmer ; recherche Abengourou (3 résultats), ouverture dossier/météo/résultat finance et affichage mobile sans débordement vérifiés. Aucune publication.

## Raccordement fiche météo → calcul PV — 16/12/2026
- [x] Fiches validées uniquement ; PVGIS avec méthode à deux horloges, résultats marqués « méthode horaire non validée » ; années bissextiles sans 29 février, non transmissibles à la batterie.
- [x] Accès direct fiche validée → formulaire PV, relecture serveur et snapshots ; calendriers/avertissements et blocage batterie codés. Aperçu vérifié sous le compte de Joël sans modifier les fiches ; moteur PV v1.1.0 confirmé hébergé sur Render.
- [ ] Premier calcul PVGIS de terrain sauvegardé/relu : attend validation de la fiche Dapaong par Joël et paramètres réels de l’installation ; aucune validation automatique ni simulation synthétique ajoutée en production.
- [ ] Publication du nouveau parcours sur le site principal : attend l’action Publier ; le déploiement Python Render a déjà été confirmé.
