# Raccordement des fiches météo au calcul PV

## Décisions de Joël

Autorisation : PVGIS avec la méthode à deux horloges testée hors ligne, en conservant la mention « méthode horaire non validée » sur les résultats. Les fiches doivent être validées avant calcul. Une année bissextile reste intacte dans la fiche ; le calcul écarte uniquement les 24 heures du 29 février, et ne peut pas alimenter la batterie.

## Parcours utilisateur

1. Ouvrir une fiche météo et vérifier ses données, sources, unités et statut.
2. Valider la fiche si les données conviennent à l’étude. Aucune validation automatique.
3. Choisir « Configurer la simulation PV ».
4. Confirmer les conventions horaires et fournir le nom, l’albédo et tous les paramètres de l’installation : altitude, puissance DC, ratio DC/AC, rendement onduleur, pertes, inclinaison, azimut, type de module, montage et GCR. Les coordonnées viennent du site enregistré.
5. Lancer la simulation. Le serveur relit la fiche sous les droits du demandeur ; il refuse les séries incomplètes, les projets d’une autre localité et les versions de moteur incompatibles.
6. Consulter les résultats, leurs avertissements et l’instantané de provenance.

## Calcul et traçabilité

Le moteur reste NREL PVWatts v8 via PySAM, version applicative PV 1.1.0. Les horodatages énergétiques restent ceux des intervalles horaires. Pour PVGIS, la minute transmise à SAM incorpore le décalage d’irradiance du fournisseur ; les valeurs et indices des séries ne sont pas déplacés. Le décalage est relu dans la réponse fournisseur d’origine, non depuis une valeur libre du navigateur. SARAH3 et ERA5 (décalage de 0,5 h pour ERA5) sont les périmètres explicitement pris en charge.

Le contrat conserve les séries NASA en unité native Wh/m² dans la fiche ; le calcul utilise une irradiance moyenne W/m² sur un intervalle d’une heure, avec interprétation explicitement confirmée et enregistrée. Vent à 10 m requis, sans extrapolation silencieuse. Les données manquantes ne deviennent jamais des zéros.

Les résultats PVGIS doivent retourner le décalage, la méthode, le statut scientifique pending et l’avertissement ; sinon la persistance refuse un succès. La version précise du moteur est exigée pour ne pas obtenir un calcul ignorant le nouveau paramètre. Une sortie PV omettant le 29 février est refusée dans les lecteurs de séries et dans la préparation batterie.

## Vérifications

- Navigateur connecté sous le compte de Joël : fiche PVGIS Dapaong non vérifiée bloquée ; lien de la fiche QA annuelle validée vers le formulaire ; moteur connecté v1.1.0 ; confirmation obligatoire ; paramètres manquants refusés ; fiche QA 168 h refusée ; CSV préservé ; affichage téléphone sans débordement.
- Render : déploiement automatique du commit 49cfdbc déclaré live et endpoint public capabilities annonçant PV v1.1.0. Ce contrôle ne démontre pas un calcul de terrain.
- 179 tests TypeScript ciblés réussis après renforcement des contrôles d’avertissements et de provenance.
- Les tests Python couvrent la conservation des libellés, l’impact effectif du décalage solaire sur la sortie SAM, l’année bissextile et le refus d’un décalage sans méthode. Suite complète Python : 283 tests réussis ; un avertissement de dépréciation Starlette/httpx, sans échec.

## Limites restantes

Aucun calcul de terrain lancé ni résultat inventé. La fiche PVGIS Dapaong de Joël reste non vérifiée et ses paramètres réels d’installation sont à fournir. Les fiches QA existantes sont synthétiques et ne constituent pas des données terrain. La séparation entre deux comptes ordinaires et la sauvegarde/relecture d’un nouveau calcul PVGIS de terrain ne sont pas vérifiées. La publication de l’interface sur le site principal reste une action distincte. La validation scientifique de la méthode horaire, des paramètres et des résultats reste à obtenir.
