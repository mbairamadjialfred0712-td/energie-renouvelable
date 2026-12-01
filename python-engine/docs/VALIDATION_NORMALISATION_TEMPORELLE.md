# Validation — normalisation temporelle

## Problème
PV exige 8 760 h (29 février retiré) ; batterie exige des heures strictement contiguës. Une année bissextile privée du 29 février passe le PV mais échoue en batterie.

## Décision (validée par M. Joël le 27/11/2026 : « Conserver et bloquer »)
- Années réelles bissextiles (NASA, 8 784 h) : conservées intactes, 29 février inclus ; passage automatique PV/batterie **bloqué**.
- Année type PVGIS : 8 760 h libellées dans l’année de référence non bissextile 2023 (mois/jour/heure UTC conservés). 2023 est un libellé, pas une année historique. Horodatages source conservés dans la provenance.
- Aucune heure supprimée, décalée, interpolée ou inventée ; manquant ≠ zéro.

## Tests (`src/features/site-reference/site-reference.test.ts`)
8 760 h, 8 784 h, bissextile sans 29 février refusée, heures manquantes, doublons, désordre, 29 février PVGIS refusé, unité inattendue refusée, valeur manquante conservée.

## Moteurs
Équations PV et batterie non modifiées ; 245 tests Python réussis.
