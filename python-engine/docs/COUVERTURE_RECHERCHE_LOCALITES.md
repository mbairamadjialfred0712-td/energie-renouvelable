# Couverture de la recherche de localités

- Référentiel local (localités avec coordonnées) puis Nominatim/OpenStreetMap (ODbL, attribution affichée, 1 requête/s, cache 30 j, User-Agent identifié).
- Filtre pays : Togo par défaut, 7 autres pays d’Afrique de l’Ouest ou tous pays.
- Homonymes marqués ; pays et région toujours affichés.
- Précision : point, centre de localité ou approximative — jamais présentée comme un relevé GPS ; correction manuelle sur carte et justification exigées.
- Le lieu retenu est relu côté serveur depuis la réponse conservée ; le navigateur ne peut pas imposer nom ni source.
- Testé : Dapaong (1 résultat, Région des Savanes). Lomé déjà sondé pour PVGIS.
- Limites : précision OSM variable en zone rurale ; pas d’import massif ; GeoNames non interrogé en direct.
