# ENERGIE RENOUVELABLE — Audit et décision sur l’alignement temporel PVGIS

**Destinataire : N’guessan Joël Dje**  
**Date de clôture : 3 décembre 2026, UTC**  
**Périmètre : PROMPT 26, PVGIS 5.3 TMY → PVWatts v8 → batterie**  
**Statut : audit documenté, intégration opérationnelle non autorisée**

## Synthèse de décision

**Le raccordement PVGIS au calcul PV doit rester bloqué.** L’origine du décalage est maintenant documentée et reproduite ; une méthode peut être préparée, mais elle nécessite l’accord de Joël et une validation dédiée avant raccordement.

- À Dapaong, `irradiance_time_offset = 0,1213 h`, soit **7 min 16,68 s**. Ce n’est pas un fuseau horaire ni une erreur de longitude : c’est le décalage entre le libellé TMY `HH:00 UTC` et l’instant du rayonnement satellite SARAH3.
- La documentation JRC demande de prendre en compte ce décalage pour calculer la hauteur solaire. Appliquer systématiquement 30 minutes à SARAH3 serait incorrect.
- Le moteur actuel annonce des intervalles horaires débutant à `HH:00`, mais fournit à PySAM un tableau `minute = 0`. Le binaire épinglé confirme un décalage de calcul `ts_shift_hours = 0`, pas un milieu d’intervalle implicite. Le contrat doit distinguer **heure énergétique** et **instant solaire**.
- Contrairement à une hypothèse possible à la lecture du code SSC amont, **supprimer le tableau `minute` échoue dans notre entrée PySAM par dictionnaire**. Cette solution n’est donc pas recommandée telle quelle.
- Les diagnostics de géométrie solaire sont cohérents avec le décalage fournisseur sur quatre localités et deux fenêtres complémentaires. Ce n’est pas une validation de la production PV, de l’autoconsommation ou des batteries de ces sites.

Aucune équation, donnée originale, simulation enregistrée, autorisation ou configuration en ligne n’a été modifiée ; aucune migration ni publication n’a été lancée. Les réponses publiques sont analysées hors application. Les seuls calculs PV exécutés sont les tests locaux existants et les sondes sur leur jeu de référence NREL, jamais les séries PVGIS non validées des sites.

## Sommaire

1. Sources et preuves
2. Format réellement reçu
3. Origine du décalage
4. Contrat du moteur PV et batterie
5. Comparaison des méthodes
6. Diagnostics sur les localités
7. Sensibilité de production et stockage
8. Tests exécutés
9. Méthode recommandée, non implémentée
10. Limites et conditions d’acceptation
11. Décision à soumettre à Joël
12. Reproduction et références techniques

## 1. Sources et preuves

Les premières consultations ont eu lieu le 1er décembre 2026. Après reprises de session, six réponses ont été récupérées à nouveau les 2 et 3 décembre ; les diagnostics chiffrés ci-dessous et l’annexe portent sur la campagne finale du 3 décembre (02:10–02:11 UTC). Les empreintes des quatre réponses principales sont identiques à celles du 1er décembre. Les paramètres, dates UTC, empreintes SHA-256, mois sélectionnés, unités et résultats sont conservés dans **`PVGIS_TEMPORAL_AUDIT_EVIDENCE.json`**, annexe du présent rapport. Les charges utiles intégrales restent des fichiers temporaires, pas des données importées en production.

Une lecture seule du cache existant confirme le dossier Dapaong : coordonnées 10,8595 / 0,2043, altitude 347 m, 8 760 lignes, SARAH3/ERA5, fenêtre 2005–2023, décalage 0,1213 h, récupération du 1er décembre à 00:32:22,960 UTC. La première ligne porte `20130101:0000`, GHI/DNI/DHI nuls et température 23,11 °C. Le dossier n’a pas été réécrit.

Sources documentaires consultées :

- [JRC — générateur TMY PVGIS 5, conventions JSON/CSV/EPW](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-tools/pvgis-typical-meteorological-year-tmy-generator_en).
- [JRC — manuel PVGIS 5, §9.3 et §10](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-user-manual_en).
- [JRC — points d’entrée de l’API](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en) ; l’application utilise exactement `/api/v5_3/tmy`, adaptateur `pvgis-tmy-5.3/1.0.0`, pas PVGIS 6.
- [JRC — couverture PVGIS 5.3](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5_en), période SARAH3 2005–2023.
- [JRC — mises à jour](https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/general-information/updates-bug-fixes_en). L’entrée du 23/11/2026 décrit une révision de la sélection des mois TMY et conserve la mention **« planned »** au jour de consultation : son déploiement précis n’est pas prouvé par cette page. Un même numéro d’API ne garantit donc pas des mois identiques à chaque récupération.
- [SSC officiel — code PVWatts v8](https://github.com/NREL/ssc/blob/develop/ssc/cmod_pvwattsv8.cpp), contrôle documentaire amont, complété par des tests du **binaire NREL PySAM 7.1.1.post1**. Le code `develop` n’est pas présenté comme la révision exacte du wheel.

Le manuel et la page TMY contiennent des exemples anciens (SARAH1/2, périodes 5.1/5.2). Les périodes, noms de variables et bases de cet audit viennent des réponses **5.3 réellement reçues** ; la convention TMY et le décalage sont explicitement décrits par la documentation actuelle.

## 2. Format réellement reçu

### 2.1 Structure et unités

`inputs.location` fournit latitude/longitude en degrés, altitude en mètres et décalage d’irradiance en heures. `inputs.meteo_data` fournit bases, bornes historiques, usage et provenance de l’horizon. `outputs.months_selected` contient 12 couples mois/année ; `outputs.tmy_hourly` contient 8 760 lignes.

| Champ JSON 5.3 | Sens | Unité native |
|---|---|---|
| `time(UTC)` | libellé horaire de la ligne TMY, exemple `20130101:0000` | UTC, `YYYYMMDD:HHMM` |
| `G(h)` | GHI, rayonnement global horizontal | W/m² (`W/m2` dans l’API) |
| `Gb(n)` | DNI, rayonnement direct normal | W/m² |
| `Gd(h)` | DHI, rayonnement diffus horizontal | W/m² |
| `T2m` | température de l’air à 2 m | °C (`degree Celsius`) |
| `WS10m` | vitesse du vent à 10 m | m/s |
| `RH` | humidité relative | % |
| `WD10m` | direction du vent à 10 m | degrés |
| `SP` | pression de surface | Pa |
| `IR(h)` | rayonnement infrarouge horizontal | W/m² |

Les cinq variables actuellement préparées pour le PV sont GHI, DNI, DHI, température et vent. Les autres champs restent dans la réponse originale. **W/m² est une irradiance, pas une énergie horaire en Wh/m².** Aucune valeur n’est convertie ni interpolée dans le diagnostic.

### 2.2 Année type et calendrier

Le TMY assemble des mois provenant d’années différentes. Il ne constitue pas une année réellement observée ni une prévision de 2023. Selon JRC, la méthode suit ISO 15927-4 ; la publication de référence est Huld et al., *Atmosphere* 2018, 9, 53, DOI [10.3390/atmos9020053](https://doi.org/10.3390/atmos9020053). Les critères de sélection incluent rayonnement global, température et humidité ; le vent n’est pas à interpréter comme une année représentative éolienne validée.

Le logiciel conserve les horodatages originaux et crée un **libellé de référence non bissextile 2023**, reprenant mois/jour/heure. Ces libellés forment une année continue ; les années sources, elles, changent entre les mois. Les horodatages historiques assemblés ne doivent pas être soumis tels quels au dispatch chronologique.

Exemple Dapaong 2005–2023 : janvier 2013, février 2019, mars 2014, avril/mai 2023, juin 2019, juillet 2005, août 2012, septembre/octobre 2008, novembre 2017, décembre 2007. Les douze associations exactes des autres réponses figurent dans l’annexe.

La règle de Joël demeure : **les années historiques bissextiles de 8 784 heures sont conservées intégralement et leur passage automatique PV/batterie est bloqué**. Le calendrier de référence TMY n’est pas une suppression du 29 février d’une année réelle.

### 2.3 Heure affichée et support temporel

En JSON/CSV, le libellé est `HH:00 UTC`. Pour SARAH, il désigne une valeur solaire native à `HH:MM`, avec l’offset explicite du fournisseur ; pour ERA5 solaire, l’offset documenté est 0,500 h, associé à une moyenne horaire. Le manuel distingue le rayonnement satellite instantané (utilisé comme représentation de l’heure) des moyennes de réanalyse. Température et vent proviennent de réanalyse et sont des valeurs horaires : **ne pas les décaler physiquement avec le rayonnement**.

En EPW, la convention de fin d’heure et le fuseau local sont différents : la ligne 01:00 correspond aux valeurs JSON 00:00. Aucun EPW n’a été utilisé dans cet audit. Ajouter 1 h pour imiter EPW dans le JSON serait une confusion de formats.

## 3. Origine du décalage

| Point représentatif d’audit | Latitude ; longitude | Altitude | Offset h | Minutes |
|---|---|---:|---:|---:|
| Lomé, Togo | 6,1300 ; 1,2200 | 8 m | 0,1121 | 6,726 |
| Dapaong, Togo | 10,8595 ; 0,2043 | 347 m | 0,1213 | 7,278 |
| Cotonou, Bénin | 6,3654 ; 2,4183 | 7 m | 0,1126 | 6,756 |
| Abidjan, Côte d’Ivoire | 5,3600 ; −4,0083 | 50 m | 0,1106 | 6,636 |

Ces points sont des coordonnées représentatives de localités pour l’audit, pas des relevés GPS de futures centrales.

La documentation TMY indique que l’offset SARAH varie avec la latitude et le balayage satellite. Le signe positif observé signifie **instant solaire = libellé UTC + offset**. Par exemple, `20130101:0700` à Dapaong correspond à un instant solaire de diagnostic `2013-01-01 07:07:16,680 UTC`, sans changer la ligne ni sa valeur.

Ce phénomène n’est :

- ni le fuseau civil (Togo/Côte d’Ivoire UTC, Bénin UTC+1) ;
- ni l’heure solaire locale, qui dépend de la longitude et de l’équation du temps ;
- ni un déplacement d’une heure des valeurs ;
- ni un changement de résolution : les valeurs restent espacées d’une heure ;
- ni une justification d’interpoler ou de multiplier arbitrairement l’irradiance.

Les deux fenêtres Dapaong 2005–2014 et 2014–2023 conservent le même offset 0,1213 h, mais des mois et des valeurs différents. L’offset n’est donc pas une correction de biais annuel.

## 4. Contrat du moteur existant

### 4.1 PV

Le contrat et le validateur exigent :

- horodatages ISO locaux **sans suffixe** de fuseau, heure standard fixe, convention `period_start` ;
- `utc_offset_hours` séparé, entre −12 et +14 ;
- 8 760 lignes, du 1er janvier 00:00 au 31 décembre 23:00, même année ;
- minute, seconde et microseconde nulles ; ni doublons, ni désordre, ni trou, sauf convention ancienne explicite d’omission du 29 février ;
- GHI/DNI/DHI en W/m², température en °C, vent en m/s, valeurs finies et complètes ;
- latitude, longitude, altitude, puissance DC, ratio DC/AC, rendement onduleur, pertes, inclinaison, azimut, type de module, montage et GCR ;
- albédo horaire ou hypothèse constante explicite ; aucune installation réelle n’a été supposée pour ces quatre localités.

Plages actuelles : GHI/DNI 0–1 500 W/m², DHI 0–1 000 W/m², température −60–70 °C, vent 0–75 m/s. Ce sont des contrôles d’entrée, pas une garantie de précision ni une validation GHI/DNI/DHI.

Le moteur transmet les champs SAM `gh`, `dn`, `df`, `tdry`, `wspd`, `alb`, les calendriers et `tz`. Il transmet toujours `minute = 0`. **Le binaire épinglé interprète cette entrée avec `ts_shift_hours = 0`**. Les tests confirment que `minute = 30` donne 0,5 h et `minute = 7,278` donne 0,1213 h. Cette possibilité du binaire n’est pas exposée par le contrat actuel ; aucun contournement du validateur n’a été ajouté.

Le calcul de transposition PVWatts inspecté utilise **DNI + DHI**, modèle de ciel Perez. Le test du binaire, en changeant uniquement GHI, conserve exactement AC et POA. GHI reste obligatoire et utile pour vérifier la cohérence, mais sa seule présence ne garantit pas qu’il pilote la production. Le wrapper actuel ne réalise pas de test de fermeture GHI/DNI/DHI.

### 4.2 Nuit et énergie

Le wrapper conserve les sorties SAM, puis exprime AC W × 1 h en kWh. Aucun écrêtage nocturne ni remplacement des entrées n’a été introduit. Le test nocturne existant utilise `GHI = 0`, pas un critère astronomique. Sur le jeu NREL testé, aucune AC positive dans ces heures ni AC négative n’a été observée. Cela ne prouve pas le comportement de tous les jeux météo ; une consommation auxiliaire négative éventuelle nécessite une convention séparant production et charge, et ne doit pas être masquée.

Pour un échantillon satellite instantané, l’utilisation comme énergie d’une heure reste une **hypothèse de représentation horaire**, pas une intégration exacte de mesures continues. L’offset de géométrie ne résout pas à lui seul cette approximation ni le comportement aux bords lever/coucher.

### 4.3 Batterie

Le moteur batterie exige des horodatages sans suffixe, à minute zéro, un pas strict d’une heure et des énergies PV/demande non négatives en kWh. Il peut valider 8 784 étapes synthétiques continues, mais ne peut pas recevoir une sortie PV dont le 29 février a été retiré : le saut de 25 heures est refusé. Cette incompatibilité ancienne n’a pas été modifiée et confirme la nécessité du blocage décidé par Joël.

L’heure du rayonnement utilisée pour la géométrie ne doit pas devenir le libellé d’un intervalle de demande ou de batterie. Les deux séries énergétiques doivent continuer à référencer le **même intervalle horaire**.

## 5. Méthodes comparées

| Méthode | Effet et conséquence | Avis |
|---|---|---|
| Conserver les timestamps historiques assemblés | préserve la provenance, mais années multiples et ordre historique non continu ; rejet du contrat PV | conserver en archive/diagnostic, pas pour le dispatch |
| Relibeller le TMY en 2023, sans offset solaire | calendrier continu, valeurs intactes ; géométrie calculée trop tôt de 6–7 min ici | insuffisant comme convention validée |
| Conversion UTC → heure standard locale | préserve les instants si le fuseau est correctement fourni ; ne résout pas l’offset SARAH | uniquement conversion explicite, jamais correction solaire |
| Ajouter 30 min à toutes les bases | peut représenter ERA5 solaire, mais ne représente pas SARAH3 ici et aggrave la fermeture solaire | rejeter comme règle universelle |
| Séparer début d’intervalle et instant solaire fournisseur | calendrier/valeurs conservés ; géométrie à `HH:00 + offset`, série énergétique rattachée à l’intervalle | méthode candidate recommandée, approbation et tests requis |
| Supprimer `minute` pour obtenir une moyenne SAM | chemin amont possible pour certains fichiers horaires ; **échec du dictionnaire PySAM utilisé** | non utilisable sans changer le chemin et le valider |
| Reconstituer/interpoler vers une moyenne d’intervalle | transforme les valeurs ; dépend d’un modèle, de la conservation d’énergie et du traitement des bords | non réalisée, hors accord actuel |
| Décaler/cycler toutes les lignes d’une heure | faux alignement météorologie/demande, invente les raccords de début/fin d’année | interdit |

Cas Cotonou : convertir un calendrier UTC complet en UTC+1 produit 01:00 le 1er janvier jusqu’à 00:00 le 1er janvier suivant. Le moteur exige une année civile locale complète. Il manque donc des données de bord pour un véritable changement de calendrier : ne pas couper ni boucler les lignes. Pour une future étude TMY, **une base de calcul UTC (`tz = 0`) commune** est une candidate plus simple ; l’affichage peut être local et la demande doit être alignée explicitement, sans valeur inventée.

## 6. Diagnostics scientifiques sur les réponses réelles

### 6.1 Méthode et seuils

L’outil hors ligne `tools/audit_pvgis_time.py` utilise **pvlib 0.11.2 / NREL SPA** pour la position solaire géométrique, pas pour produire un résultat électrique. Quatre interprétations sont comparées : référence 2023 sans offset, référence avec offset fournisseur, référence avec 30 minutes, années sources avec offset fournisseur.

Le diagnostic de fermeture est :

**résidu = GHI − [DNI × cos(zénith solaire) + DHI]**, en W/m².

Le RMSE est calculé sur **les mêmes lignes** pour les quatre méthodes, soleil géométrique à plus de 5° dans toutes les interprétations et trois valeurs finies. Le test nocturne compte des valeurs >5 W/m² lorsque le soleil géométrique est à moins de −3°. Ces seuils sont des filtres de diagnostic explicitement choisis pour écarter le crépuscule ; **ils ne sont pas des critères d’acceptation approuvés**. La réfraction, l’horizon réel du site et les obstacles ne sont pas reproduits dans SPA.

### 6.2 Cohérence GHI/DNI/DHI

| Localité/fenêtre | Heures communes | RMSE sans offset | RMSE offset fournisseur, référence | RMSE +30 min | RMSE offset, années sources |
|---|---:|---:|---:|---:|---:|
| Lomé 2005–2023 | 3 902 | 7,898 | 0,470 | 27,326 | 0,456 |
| Dapaong 2005–2023 | 3 902 | 9,384 | 0,661 | 29,263 | 0,597 |
| Cotonou 2005–2023 | 3 911 | 7,551 | 0,566 | 25,636 | 0,444 |
| Abidjan 2005–2023 | 4 015 | 6,339 | 0,473 | 22,863 | 0,390 |
| Dapaong 2005–2014 | 3 902 | 9,201 | 0,574 | 28,968 | 0,554 |
| Dapaong 2014–2023 | 3 902 | 9,347 | 0,524 | 29,340 | 0,556 |

Tous les RMSE sont en W/m², arrondis pour présentation. L’amélioration avec l’offset confirme l’interprétation documentaire ; elle ne démontre pas l’exactitude terrain des trois variables, qui proviennent d’un même système de modélisation. La différence référence/années sources met en évidence le petit effet de calendrier astronomique TMY ; elle n’autorise pas à mélanger les calendriers dans le stockage.

### 6.3 Complétude, température et rayonnement cumulé

Les six réponses contiennent exactement 8 760 heures ; aucun doublon canonique, désordre, valeur manquante dans les cinq variables, valeur négative de rayonnement/vent ni incohérence mois/année source n’a été relevé.

| Point/fenêtre | Température min–max °C | Somme GHI kWh/m² | Somme DNI kWh/m² | Somme DHI kWh/m² | GHI journalier min–max kWh/m² |
|---|---|---:|---:|---:|---|
| Lomé | 21,34–32,77 | 2 097,664 | 1 755,697 | 823,068 | 0,962–7,284 |
| Dapaong | 15,91–41,02 | 2 195,685 | 1 952,476 | 825,416 | 1,180–7,561 |
| Cotonou | 23,93–29,42 | 1 994,439 | 1 595,647 | 845,976 | 0,886–7,356 |
| Abidjan | 22,22–30,91 | 1 799,311 | 1 229,723 | 947,156 | 0,873–7,294 |
| Dapaong 2005–2014 | 16,99–40,06 | 2 193,582 | 1 941,921 | 836,799 | 1,180–7,528 |
| Dapaong 2014–2023 | 16,30–41,02 | 2 222,595 | 1 982,061 | 827,346 | 2,028–7,561 |

Ces cumuls sont **somme des échantillons W/m² × 1 h / 1 000**, proxy d’irradiation représentative horaire pour SARAH3, pas une intégration continue mesurée. Le DNI est sur un plan normal au rayonnement : sa somme ne s’additionne pas directement au DHI pour obtenir le GHI. Aucune de ces valeurs n’est une production électrique.

Changer uniquement l’instant de géométrie conserve exactement les valeurs et leurs cumuls par intervalle. Cette invariance n’implique **pas** une production PV inchangée : la transposition, les pertes angulaires et la température de cellule peuvent évoluer. Les différences entre fenêtres reflètent la sélection TMY ; elles ne sont pas une tendance historique estimée.

### 6.4 Lever, coucher et nuit

Repères SPA le 21 mars du calendrier de référence 2023, UTC, arrondis à la minute :

| Localité | Lever | Transit | Coucher |
|---|---|---|---|
| Lomé | 05:59 | 12:02 | 18:06 |
| Dapaong | 06:03 | 12:06 | 18:10 |
| Cotonou | 05:54 | 11:58 | 18:01 |
| Abidjan | 06:20 | 12:23 | 18:27 |

Les trois dates 21 mars, 21 juin et 21 décembre sont conservées dans l’annexe pour chaque point. Ce sont des repères astronomiques, pas des heures constatées sur terrain. Les variations avec la longitude sont distinctes de l’offset satellite et du fuseau civil.

Avec l’offset fournisseur, **aucune valeur GHI/DNI/DHI >5 W/m² sous −3° d’élévation** n’a été trouvée sur les six réponses. Ce constat est aussi vrai sans offset et ne suffit donc pas à choisir la méthode. Avec +30 minutes systématiques, 7 heures GHI/DHI sont signalées à Dapaong et 11 à Abidjan (12 et 5 dans les fenêtres Dapaong complémentaires). Rien n’a été corrigé ou mis à zéro. Le bord crépusculaire doit faire l’objet d’une validation spécifique, plus fine que ce filtre nocturne.

## 7. Impacts sur production et stockage

### 7.1 Sonde locale du binaire : jeu NREL, pas un site africain

Afin de ne pas connecter les données PVGIS non validées, les sondes PV utilisent seulement **le jeu NREL TMY3 723170 Greensboro distribué avec pvlib**, déjà utilisé par les régressions. Installation **fictive de test** : 4 kWc, ratio 1,2, rendement 96 %, pertes 14,08 %, inclinaison 20°, azimut 180°, module/montage 0, GCR 0,4, albédo 0,2 ; coordonnées et altitude du fichier NREL, fuseau du fichier. Ces paramètres ne décrivent aucune centrale de Joël.

| Sonde PySAM | `ts_shift_hours` | AC annuelle kWh | Écart annuel vs minute zéro | Écart horaire maximal kWh | Écart quotidien maximal kWh |
|---|---:|---:|---:|---:|---:|
| `minute = 0` | 0 | 5 372,405 | référence | 0 | 0 |
| `minute = 30` | 0,5 | 5 405,805 | +0,622 % | 0,493 | 0,992 |
| `minute = 7,278` | 0,1213 | 5 387,071 | +0,273 % | 0,180 | 0,266 |
| `minute` absent | — | calcul refusé | — | — | — |
| GHI mis à zéro, DNI/DHI inchangés | 0 | 5 372,405 | exactement identique | 0 | 0 |

La sonde 0,1213 h est une **perturbation temporelle volontaire du jeu NREL**, pas son offset documenté. Elle démontre la sensibilité et le comportement du binaire, sans mesurer le gain d’une correction à Dapaong. La sonde de GHI volontairement incohérente n’est pas un jeu validé ; elle teste uniquement la dépendance du modèle.

Les écarts horaires et quotidiens sont calculés entre les mêmes lignes/intervalles, sans décaler les résultats dans le calendrier. Aucun pourcentage PVGIS de production n’est annoncé pour les quatre points : paramètres d’installation validés et convention d’échantillonnage approuvée manquent encore.

### 7.2 Batterie et autoconsommation

Un test **entièrement synthétique de deux heures** conserve 2 kWh PV et 2 kWh de demande :

- PV `[2 ; 0]`, demande `[2 ; 0]` : énergie non servie 0 kWh ;
- PV `[0 ; 2]`, même demande : énergie non servie 2 kWh, la batterie initialement à son SOC minimal ne peut pas déplacer rétroactivement l’énergie.

Batterie de test : capacité de référence 10 kWh, limites 5 kW, SOC 10–90 %, SOC initial 10 %, rendements 95 % ; aucune donnée de matériel réel n’est supposée. La conservation d’un total PV ne garantit donc pas la conservation de l’autoconsommation, des cycles, du SOC ou du déficit. Le test n’est pas une approximation du décalage de 7 minutes : il démontre seulement le risque de mauvaise correspondance temporelle.

### 7.3 Hybrides

Aucun dispatch hybride de site n’a été calculé. Sans profils de demande et autres sources alignés sur les mêmes intervalles, l’impact quantitatif reste **non déterminé**. Le moteur hybride chronologique n’est pas validé par cet audit ; des totaux annuels compatibles ne suffisent pas.

## 8. Tests exécutés et résultats

Environnement local : PySAM **7.1.1.post1**, pvlib **0.11.2**, Python 3.13 du sandbox (et non le Python 3.12.7 du service hébergé). L’environnement exact des bibliothèques figure dans l’annexe. Aucun test d’exécution Render ni nouvelle persistance n’a été effectué.

- **62 tests TypeScript ciblés réussis**, 7 fichiers : référentiel, météo, CSV PV, contrat batterie, accès moteur et sources batterie. Six nouveaux cas temporels.
- **258 tests Python réussis**, suite complète : 245 tests préexistants + 13 nouveaux cas d’audit. Les anciennes assertions ne sont ni supprimées ni assouplies.
- Deux avertissements de dépendances (Starlette/httpx et API pandas utilisée par pvlib) ; aucune erreur de test. Aucune dépendance du projet n’a été changée pour les masquer.

| Exigence | Preuve de test |
|---|---|
| 8 760 heures, TMY | calendrier canonique complet, source mois/année conservée ; diagnostic synthétique sans mutation |
| Timestamps UTC | acceptés dans le référentiel ; suffixes `Z`/`+00:00` refusés par le contrat PV local actuel |
| Timestamps locaux | sans fuseau refusés comme UTC dans le référentiel ; calendrier local NREL accepté par PV |
| Fuseau UTC+1 | instant conservé lors d’une conversion explicite ; débordement d’année démontré ; suffixe refusé par le contrat PV |
| Décalage fractionnaire | 0,1213 h = 07:16,680 ; timestamp solaire non accepté comme début d’intervalle ; minute PySAM distincte démontrée |
| Année bissextile | 8 784 conservées et non compatibles dans le référentiel ; suppression du 29 février refusée par la batterie |
| Nuit | anomalie synthétique détectée, jamais supprimée ; test PV NREL existant conservé |
| Manquantes | null conservé, total annuel indisponible, entrée moteur refusée |
| Doublons/désordre | refus par les tests existants référentiel/PV/batterie |
| Production PV | bilans horaires/journaliers/annuels existants, contrôle croisé pvlib existant, sondes du binaire épinglé |
| Batterie | bilans/SOC existants, sensibilité chronologique synthétique et refus de trou bissextile |

**Tests logiciels réussis ≠ validation scientifique complète.** La suite existante contient une convention ancienne PV d’omission explicite du 29 février : son succès n’annule pas la règle actuelle de Joël interdisant le transfert automatique d’une année réelle bissextile.

## 9. Méthode recommandée — candidate, non implémentée

Pour une prochaine phase autorisée, conserver trois niveaux séparés :

1. **Archive fournisseur immuable** : JSON original, années sources, unités, paramètres, URL, date, horizon, offset, empreinte et mois TMY.
2. **Calendrier énergétique TMY** : 8 760 intervalles de référence non bissextile, début à `HH:00`, base UTC candidate commune PV/demande/batterie ; aucune valeur décalée, supprimée, cyclée ou interpolée.
3. **Instant solaire explicite** : `HH:00 + irradiance_time_offset`, réservé à la géométrie et à la transposition. Ne pas transformer cet instant en heure de demande, de température ou de vent.

Dans un **futur contrat versionné**, le wrapper pourrait transmettre l’offset fournisseur au tableau `minute` PySAM indépendamment des timestamps énergétiques, tout en conservant la trace `ts_shift_hours`. Le binaire accepte la minute fractionnaire ; cela ne prouve pas à lui seul l’interprétation de toutes les autres variables ni l’intégration de l’énergie. Cette adaptation doit être évaluée séparément, sans changer les équations PVWatts et sans réinterpréter les simulations historiques.

Pour SARAH3, documenter explicitement la représentation d’un instant satellite par une énergie horaire. Pour une vraie moyenne ERA5 solaire, définir séparément la convention de milieu/support d’intervalle et le traitement du lever/coucher : **ne pas réutiliser aveuglément la règle SARAH ni conclure qu’un tableau `minute=30` active le mode moyenne SSC**.

Le calendrier astronomique de référence et les années sources doivent être comparés dans la validation future ; les faibles résidus observés ne remplacent pas une tolérance d’acceptation approuvée par Joël.

## 10. Limites et conditions d’acceptation

Non prouvé par cet audit :

- précision terrain des valeurs modélisées, horizon précis, capteurs ou coordonnées de centrale ;
- équivalence parfaite instant SARAH / énergie moyenne d’une heure ;
- production réelle des quatre localités, autoconsommation, dimensionnement ou performance batterie/hybride ;
- validité d’un décalage unique pour toute base ou toute future version ;
- compatibilité annuelle UTC/local d’un profil de demande réel du Bénin ;
- reproductibilité numérique sur la version hébergée après adaptation ;
- déploiement effectif de la révision TMY annoncée « planned » ;
- enforcement général d’une interdiction de validation manuelle : le dossier est non vérifié et la provenance indique `pending_scientific_timing_validation`, mais cette indication ne vaut pas une validation scientifique ni une autorisation de connecter la série par un autre parcours.

Avant toute connexion opérationnelle :

1. Joël approuve la convention candidate et les critères d’acceptation, sans assimiler cet accord à une validation des données de terrain.
2. Implémentation isolée et versionnée ; entrées/archives historiques inchangées ; aucun fallback ou correction cachée.
3. Tests discriminants de géométrie, lever/coucher, météo non solaire, bilans et sortie temporelle sur les bases effectivement supportées.
4. Étude comparative contrôlée sur les quatre jeux : installation explicitement documentée, profils de demande et batterie compatibles ; paramètres synthétiques clairement signalés s’ils sont autorisés comme tels.
5. Vérification de tous les bilans horaires/journaliers/annuels, SOC, énergie non servie et conventions terminales ; tolérances validées.
6. Relecture de la provenance, de la version, des résultats et des refus ; puis validation scientifique écrite de Joël avant raccordement.

## 11. Décision nécessitant l’accord de Joël

**Décision proposée : autoriser seulement une prochaine phase de validation isolée de la méthode « calendrier énergétique séparé + instant solaire fournisseur », sans connexion automatique ni publication.**

La valeur 0,1213 h de Dapaong ne doit pas devenir un réglage universel : chaque dossier conserve son offset fournisseur. La conversion civile ne remplace pas cette donnée. Les valeurs météorologiques restent intactes.

**Conclusion : l’explication et les diagnostics permettent de poursuivre la préparation scientifique ; l’intégration PVGIS au moteur PV reste bloquée jusqu’à approbation de la méthode et validation des preuves manquantes.** Aucun résultat de site n’est déclaré validé.

## 12. Reproduction et références techniques

Depuis la racine du projet, avec les dépendances Python de développement installées dans un environnement isolé :

```text
bunx vitest run --maxWorkers=2 src/features/site-reference src/features/weather src/features/engine/pv-csv.test.ts src/features/engine/battery-contract.test.ts src/lib/engine-access.test.ts src/lib/battery-source.test.ts

# Depuis python-engine :
PYTHONDONTWRITEBYTECODE=1 python -m pytest -q -p no:cacheprovider
PYTHONDONTWRITEBYTECODE=1 python tools/audit_pvgis_time.py --input-dir /tmp/pvgis-audit/raw --output /tmp/pvgis-audit/diagnostics.json
```

L’outil ne contacte aucun service et ne sauvegarde aucune simulation. Il lit uniquement les JSON disponibles dans son dossier d’entrée, ignore le manifeste sans `outputs`, et produit des diagnostics. Pour reproduire exactement cette campagne, les réponses originales doivent être récupérées et leurs empreintes comparées au manifeste : un nouvel appel API peut produire un TMY différent. Les empreintes de l’annexe permettent de détecter ce cas mais ne remplacent pas les fichiers originaux.

Références code audité :

- `src/lib/providers/pvgis.server.ts:7–15` : endpoint, adaptateur et lecture TMY.
- `src/features/site-reference/site-reference.ts:18–35,54–85` : UTC, bissextiles, conservation `raw_time`, calendrier de référence et offset.
- `src/lib/site-reference.server.ts:77–87` : préparation non vérifiée, provenance et statut d’attente temporelle.
- `python-engine/app/api/schemas/contract.py:42–49` : contrat temporel.
- `python-engine/app/engines/pv/engine.py:94–147,160–169,192–230` : validations, minute zéro, ressources, énergie et metadata.
- `python-engine/app/engines/battery/engine.py:93–129,169–193` : validation chronologique et bilan.
- `python-engine/tests/test_pv_engine.py:25–45,85–105,213–228` : fixture NREL, contrôle nuit et calendrier ancien.
- `python-engine/tests/test_pvgis_temporal_audit.py` et `src/features/site-reference/temporal-audit.test.ts` : nouvelles preuves sans raccordement.
- `python-engine/tools/audit_pvgis_time.py` : diagnostics indépendants, archive intacte, masque diurne identique entre méthodes.

Le code SSC `develop` consulté (blob `26a9c94cce1eacbf18420fdfa0a2bbdeed110722`) décrit la distinction minute/instantané aux lignes 692–717 et DNI/DHI aux lignes 900–905. Les conclusions concernant notre environnement s’appuient prioritairement sur les sondes **du wheel épinglé**, notamment le refus de l’entrée dictionnaire sans `minute`.