# Décision proposée après l’audit PVGIS

Le décalage de Dapaong est **7 min 16,68 s** : il indique l’instant du rayonnement satellite, pas un changement de fuseau horaire.

Les contrôles sur **Lomé, Dapaong, Cotonou et Abidjan** soutiennent l’utilisation de l’instant indiqué par PVGIS pour calculer la position du soleil ; ils ne valident pas encore la production des sites.

La méthode proposée conserve les données intactes et distingue :
- **les heures de production, de demande et de batterie**, sur les mêmes intervalles ;
- **l’instant du rayonnement**, utilisé uniquement pour la géométrie solaire.

**62 tests ciblés et 258 tests Python ont réussi.** Le moteur actuel impose cependant une convention à clarifier ; rien n’a été corrigé ni raccordé dans cette phase.

L’accord demandé porte seulement sur **une prochaine validation isolée** de cette méthode, pas sur une publication, un transfert automatique ou une déclaration de fiabilité des données.

Le rapport complet est conservé dans le dossier de documentation : `VALIDATION_ALIGNEMENT_TEMPOREL_PVGIS.md`, avec une annexe de preuves chiffrées. Les années réelles bissextiles restent intactes et bloquées.