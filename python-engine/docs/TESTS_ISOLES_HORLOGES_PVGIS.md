# ENERGIE RENOUVELABLE — Tests isolés des horloges PVGIS

**Destinataire : N’guessan Joël Dje**  
**Date : 4 décembre 2026, UTC**  
**Statut : méthode candidate testée hors application ; raccordement non autorisé**

## 1. Autorisation et périmètre

Joël a autorisé les tests isolés de la séparation entre heures énergétiques et instant solaire, sans raccordement PVGIS aux simulations et sans publication. Cet accord n’est ni une validation des données de terrain ni une autorisation d’intégration.

Cette phase ajoute seulement des outils de développement hors ligne, des tests et des preuves. Aucun moteur de production, contrat applicatif, adaptateur, autorisation, donnée enregistrée ou configuration hébergée n’a changé. Aucune migration, simulation de site ou publication n’a été lancée.

## 2. Méthode effectivement expérimentée

L’outil `tools/pvgis_isolated_clock.py` conserve trois objets distincts :

1. **Libellés originaux** : chaînes PVGIS et années sources, conservées sans modification.
2. **Débuts des intervalles énergétiques** : calendrier TMY de référence 2023 en UTC, 8 760 heures consécutives à minute zéro. 2023 est un libellé, pas une année observée.
3. **Instants solaires** : début d’intervalle UTC + décalage d’irradiance explicite du fournisseur, sans déplacer les lignes ni les valeurs.

Exemple Dapaong : heure énergétique `2023-01-01 07:00:00 UTC`, instant solaire `07:07:16,680 UTC`. Le décalage de 436,68 secondes n’est pas un fuseau horaire.

Les valeurs de GHI, DNI, DHI, température et vent restent attachées à leur ligne d’origine. L’outil ne convertit pas l’irradiance en production et ne prétend pas que température et vent ont été mesurés à l’instant solaire.

### Refus explicites

- Données historiques, notamment années réelles bissextiles : bloquées sans suppression du 29 février.
- Année de référence bissextile : refusée dans ce candidat TMY.
- Série incomplète, désordonnée, doublons ou source mois/année incohérente : refus sans réparation.
- Décalage manquant, non numérique, infini, négatif ou supérieur/égal à une heure : refus. Cette plage est une limite de l’expérience, pas une affirmation universelle sur PVGIS.
- Base solaire inconnue : refus. SARAH3 est expérimentée sur réponses réelles ; ERA5 solaire à 0,5 h est testé uniquement comme cas synthétique documenté, sans validation de son intégration horaire.

## 3. Vérification sur six réponses réelles

Les six réponses publiques ont été récupérées le **04/12/2026 entre 08:40:27 et 08:40:33 UTC**, uniquement dans des fichiers temporaires hors application. Leurs empreintes SHA-256 sont identiques à celles de la campagne du 03/12/2026. Aucune réponse n’a été importée dans le cache ou les fiches météo de l’application.

| Point / fenêtre historique TMY | Lignes | Offset solaire (s) | RMSE de fermeture avec offset (W/m²) |
|---|---:|---:|---:|
| Lomé 2005–2023 | 8 760 | 403,56 | 0,470 |
| Dapaong 2005–2023 | 8 760 | 436,68 | 0,661 |
| Cotonou 2005–2023 | 8 760 | 405,36 | 0,566 |
| Abidjan 2005–2023 | 8 760 | 398,16 | 0,473 |
| Dapaong 2005–2014 | 8 760 | 436,68 | 0,574 |
| Dapaong 2014–2023 | 8 760 | 436,68 | 0,523 |

Pour les six réponses : 8 760 labels énergétiques UTC, 8 760 instants solaires, décalage exact sur chaque paire, contenu original et valeurs inchangés après diagnostic. Le contrôle d’immutabilité compare les octets du fichier et le contenu JSON avant/après.

Le RMSE reprend le diagnostic pvlib/NREL SPA du précédent audit, sur les mêmes lignes diurnes pour chaque méthode. Les seuils d’élévation >5°, nuit <−3° et rayonnement >5 W/m² sont des filtres de diagnostic, **pas des seuils d’acceptation scientifique**. Le petit résidu ne prouve pas la précision terrain, car les rayonnements proviennent d’un même système de modélisation.

La preuve structurée `PVGIS_ISOLATED_CLOCK_EVIDENCE.json` conserve dates de récupération, URLs publiques, empreintes, versions, bornes temporelles et diagnostics. Les fichiers originaux demeurent temporaires : pour refaire exactement l’expérience, récupérer les réponses puis comparer leurs empreintes ; une réponse future peut changer.

## 4. Tests logiciels

**22 nouveaux cas Python** vérifient :

- Dapaong : 0,1213 h = 7 min 16,680 s, sans changement d’heure énergétique.
- Conservation intégrale des valeurs, cumuls d’échantillons et années sources ; aucune interpolation.
- UTC+1 : l’affichage du dernier intervalle déborde au 1er janvier suivant, sans cycler ni supprimer de données.
- Refus des offsets absents/non pris en charge, des calendriers invalides et des 8 784 heures historiques, qui restent intactes.
- Géométrie synthétique sur quatre coordonnées représentatives, avec contrôles aux dates 21 mars, 21 juin et 21 décembre. Ces séries fabriquées ne sont pas des mesures et les seuils numériques ne constituent pas des tolérances d’ingénierie.
- Batterie locale : un calendrier énergétique TMY à minute zéro est accepté sur un jeu **entièrement synthétique à production et demande nulles** ; les instants solaires fractionnaires sont refusés comme calendrier batterie.

Résultat final : **280 tests Python réussis**, dont les 258 existants et ces 22 nouveaux cas ; **62 tests TypeScript ciblés réussis**. Deux avertissements de dépendances Python restent visibles ; aucune assertion ancienne n’a été assouplie.

Les sondes PySAM antérieures sont réexécutées sur le seul fichier NREL TMY3 de régression : elles confirment `ts_shift_hours` à 0 / 0,5 / 0,1213 selon `minute`. **Aucune série PVGIS réelle n’a été soumise à PVWatts ni à la batterie.** Les outils candidats n’ajoutent pas de prise en charge du décalage dans le moteur opérationnel.

Environnement : Python 3.13.18 local, PySAM 7.1.1.post1, pvlib 0.11.2, pandas 3.1.2, NumPy 2.5.5. Ce n’est pas une recette de la version hébergée Python 3.12.7.

## 5. Limites et décision suivante

**Conclusion logicielle : la séparation des deux horloges est réalisable sans déplacer les données. Conclusion scientifique : validation encore incomplète.**

Restent à définir et approuver avant une autre phase :

- représentation d’un instant satellite SARAH par une énergie horaire, particulièrement au lever/coucher ; horizon réel et météo non solaire ;
- critères d’acceptation de géométrie, transposition, bilans énergétiques et stockage ;
- paramètres d’installation et profils de demande documentés pour une étude comparative contrôlée ;
- contrat versionné, adaptation isolée du wrapper et preuve que les sorties restent associées au bon intervalle ;
- recette hébergée et validation scientifique écrite avant raccordement.

Ces points attendent une décision scientifique et des données documentées ; aucune production, autonomie ou fiabilité de site n’est déclarée. Les années réelles bissextiles restent intégralement conservées et bloquées. Aucun test multi-compte ou de version publiée n’était dans cette autorisation.

## 6. Reproduction

Depuis `python-engine`, avec les dépendances de développement dans un environnement isolé :

```text
PYTHONDONTWRITEBYTECODE=1 python -m pytest -q -p no:cacheprovider
PYTHONDONTWRITEBYTECODE=1 python -m tools.validate_pvgis_isolated_clocks --input-dir /tmp/pvgis-isolated/raw --output /tmp/pvgis-isolated/evidence.json
```

Depuis la racine du projet :

```text
bunx vitest run --maxWorkers=2 src/features/site-reference src/features/weather src/features/engine/pv-csv.test.ts src/features/engine/battery-contract.test.ts src/lib/engine-access.test.ts src/lib/battery-source.test.ts
```

Le validateur hors ligne refuse un dossier sans fichiers au lieu de présenter un contrôle vide comme réussi. Il ne contacte aucun service, ne sauvegarde aucune simulation et ne peut pas raccorder de météo aux moteurs.