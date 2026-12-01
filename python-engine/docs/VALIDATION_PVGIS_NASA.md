# Validation — fournisseurs PVGIS et NASA POWER

| | PVGIS 5.3 TMY | NASA POWER horaire |
|---|---|---|
| Accès | Serveur, sans clé | Serveur, sans clé |
| Unités | W/m², °C, m/s 10 m (contrôlées) | Wh/m² par heure, °C, m/s 10 m (contrôlées) |
| Calendrier | 8 760 h type | année réelle, 8 784 h si bissextile |
| Nature | Modélisée (SARAH-3, ERA5) | Modélisée (grille ~1°) |

## Cache et quotas
Clé : fournisseur + version + coordonnées (4 décimales) + paramètres. Durée : PVGIS 30 j, NASA 7 j, Nominatim 30 j. Quotas : 20/jour/compte/fournisseur, 200/jour global, ≥ 2 s entre appels (Nominatim ≥ 1,1 s, un seul en cours). Erreurs (429, délai, format, taille > 15 Mo) journalisées et réessai bloqué 5 min.

## Recette réelle
Dapaong (10,8595 N ; 0,2043 E) : PVGIS 8 760 h, 0 manquante, altitude 347 m, GHI 2 195,69 kWh/m²/an (somme simple des heures, modélisée). NASA 2024 : 8 784 h conservées, PV bloqué. Fiche météo non vérifiée créée et relue.

## À valider par M. Joël
Décalage d’irradiance PVGIS, usage de l’année type, comparaison PVGIS/NASA.
