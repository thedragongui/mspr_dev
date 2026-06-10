# Questionnaire pour l’interview de cadrage – Phase 2 (automatisation des entrepôts)

Ce questionnaire prépare la prochaine réunion client sur l’automatisation chauffage / aération / humidification des entrepôts. Il sert à préciser le périmètre métier, les règles de sécurité, les responsabilités et les priorités de déploiement.

## 1. Objectifs métier

1. Quel problème prioritaire souhaitez-vous résoudre avec l’automatisation : réduction des pertes, baisse des interventions manuelles, conformité qualité, traçabilité ?
2. Quels entrepôts ou pays sont les plus critiques aujourd’hui ?
3. Quels types de lots sont les plus sensibles aux variations de température ou d’humidité ?
4. Quelle est la durée maximale acceptable d’une condition hors plage avant intervention ?
5. Souhaitez-vous uniquement assister les opérateurs ou laisser le système agir automatiquement ?
6. Quels gains attendez-vous : temps, qualité, baisse des alertes, réduction des coûts ?

## 2. Règles de stockage et tolérances

1. Les seuils actuels par pays sont-ils validés par la direction qualité ?
2. Existe-t-il des seuils différents selon variété, qualité, client ou durée de stockage ?
3. Faut-il appliquer une tolérance temporaire avant de déclencher une action ?
4. Une mesure isolée hors plage doit-elle déclencher une action ou faut-il confirmer avec plusieurs mesures ?
5. Les seuils doivent-ils être modifiables par les utilisateurs métier ?
6. Qui a le droit de modifier les seuils ?

## 3. Actionneurs et équipements

1. Quels équipements existent déjà dans les entrepôts : chauffage, ventilation, extracteurs, humidificateurs ?
2. Ces équipements sont-ils pilotables électriquement ou uniquement manuellement ?
3. Existe-t-il des automates industriels déjà en place ?
4. Les actionneurs remontent-ils un état de fonctionnement ?
5. Peut-on mesurer l’effet d’une action dans un délai défini ?
6. Quels fournisseurs ou modèles d’équipements sont imposés ?

## 4. Modes manuel et automatique

1. Quels entrepôts peuvent fonctionner en automatique complet ?
2. Dans quels cas le mode manuel doit-il rester obligatoire ?
3. Qui peut passer un entrepôt du mode automatique au mode manuel ?
4. Faut-il une validation humaine avant chaque action ?
5. Une action automatique doit-elle pouvoir être annulée depuis l’interface ?
6. Souhaitez-vous un mode “surveillance seule” pendant une phase pilote ?

## 5. Sécurité

1. Quels sont les risques opérationnels liés au chauffage, à l’humidification ou à l’aération ?
2. Existe-t-il des seuils absolus à ne jamais dépasser ?
3. Quelle durée maximale d’activation autoriser pour chaque actionneur ?
4. Faut-il un arrêt d’urgence physique, logiciel, ou les deux ?
5. Que doit faire le système si un capteur semble défaillant ?
6. Que doit faire le système si un actionneur ne répond pas ?
7. Existe-t-il des contraintes réglementaires locales par pays ?

## 6. Maintenance

1. Qui maintient les capteurs et actionneurs ?
2. Quelle fréquence de calibration des capteurs est prévue ?
3. Comment détecter une dérive de capteur ?
4. Comment tracer une intervention de maintenance ?
5. Quel délai de remplacement est acceptable pour un capteur défaillant ?
6. Les équipes locales ont-elles les compétences nécessaires ou faut-il prévoir une formation ?

## 7. Supervision et alertes

1. Qui doit recevoir les alertes : exploitation, qualité, maintenance, siège ?
2. Quels canaux sont attendus : email, SMS, notification application, tableau de bord ?
3. Quels niveaux d’alerte faut-il distinguer : information, avertissement, critique ?
4. Quels événements doivent être historisés ?
5. Faut-il un acquittement obligatoire des alertes ?
6. Quel reporting périodique est attendu par le siège ?

## 8. Traçabilité et conformité

1. Combien de temps conserver les mesures et actions automatiques ?
2. Faut-il pouvoir exporter l’historique d’un lot pour un client ?
3. Les actions manuelles doivent-elles être signées par un utilisateur ?
4. Faut-il journaliser chaque changement de seuil ?
5. Existe-t-il des audits qualité à prendre en compte ?
6. Quelles données sont sensibles ou confidentielles ?

## 9. Priorités de déploiement

1. Quel pays doit être équipé en premier ?
2. Quel entrepôt est le meilleur candidat pour un pilote ?
3. Quel planning de déploiement est réaliste ?
4. Quels critères permettent de valider la phase pilote ?
5. Quelle interruption d’activité est acceptable pendant l’installation ?
6. Quel budget cible est prévu par entrepôt ?

## 10. Indicateurs de réussite

1. Quel taux de réduction des alertes attendez-vous ?
2. Quel temps moyen de retour à la normale visez-vous ?
3. Quel taux de disponibilité capteur/actionneur est acceptable ?
4. Quel taux d’intervention manuelle doit être conservé ?
5. Comment mesurerez-vous l’impact qualité sur les lots ?
6. Quels indicateurs doivent apparaître dans le tableau de bord siège ?

## 11. Scénarios d’incident

1. Que faire si la température reste hors plage malgré l’action automatique ?
2. Que faire si l’humidité augmente alors que le système tente de la réduire ?
3. Que faire si les capteurs de deux zones d’un même entrepôt donnent des valeurs contradictoires ?
4. Que faire en cas de coupure réseau entre pays et siège ?
5. Que faire en cas de coupure électrique locale ?
6. Qui décide de sortir un lot du stock après incident ?

## 12. Formation et conduite du changement

1. Quels profils utilisateurs devront être formés ?
2. Quels supports sont attendus : guide, vidéo, atelier, fiche réflexe ?
3. Qui seront les référents locaux par pays ?
4. Comment recueillir les retours utilisateurs pendant le pilote ?
5. Quelles résistances au changement anticipez-vous ?
6. Quel calendrier de communication interne faut-il prévoir ?

## Synthèse attendue après interview

À l’issue de l’entretien, l’équipe projet doit produire :

- les règles métier validées ;
- les modes de fonctionnement retenus ;
- les seuils de sécurité ;
- les responsabilités par rôle ;
- le périmètre du pilote ;
- les indicateurs de réussite ;
- les risques majeurs et plans de mitigation.
