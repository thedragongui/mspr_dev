# Schéma de principe – Automatisation phase 2 (chauffage / aération / humidification)

Ce livrable prépare une phase 2 dans laquelle les entrepôts FutureKawa ne se limitent plus à surveiller les conditions de stockage, mais pilotent automatiquement des équipements de correction.

## Objectif

Automatiser le maintien des conditions de stockage du café vert en pilotant :

- chauffage ;
- aération / ventilation ;
- humidification ;
- déshumidification éventuelle ;
- signalement d’incident et passage en mode manuel.

## Schéma logique

```text
Capteurs température/humidité
      |
      v
Microcontrôleur ou automate local
      |
      +-- Publication MQTT vers FutureKawa
      |
      v
Moteur de décision local
      |
      +-- Température trop basse  -> chauffage
      +-- Température trop haute  -> aération / ventilation
      +-- Humidité trop basse     -> humidification
      +-- Humidité trop haute     -> aération / déshumidification
      |
      v
Actionneurs
      |
      v
Nouvelle mesure + journal d'action
      |
      v
Backend pays + alertes + supervision siège
```

## Intégration avec l’existant

La phase 2 réutilise :

- les capteurs température/humidité ;
- le broker MQTT local ;
- le format de payload `warehouse_id`, `temperature`, `humidity`, `timestamp` ;
- le backend pays pour historiser les mesures ;
- le backend central pour consolider ;
- l’interface Web pour afficher l’état et les alertes.

Elle ajoute :

- un moteur de décision ;
- des commandes d’actionneurs ;
- un journal des actions automatiques ;
- un mode manuel / automatique ;
- des règles de sécurité.

## Règles nominales

| Situation | Décision | Actionneur | Fin d’action |
| --- | --- | --- | --- |
| Température < seuil bas | Réchauffer | Chauffage | retour dans la plage cible |
| Température > seuil haut | Refroidir / renouveler l’air | Ventilation ou aération | retour dans la plage cible |
| Humidité < seuil bas | Humidifier | Humidificateur | retour dans la plage cible |
| Humidité > seuil haut | Assécher / aérer | Ventilation ou déshumidificateur | retour dans la plage cible |
| Valeurs dans la plage | Maintenir | Aucun changement | surveillance |

Exemple Brésil :

- cible température : 29 °C ;
- plage acceptable : 26 à 32 °C ;
- cible humidité : 55 % ;
- plage acceptable : 53 à 57 %.

## Cas dégradés

| Cas | Risque | Réaction attendue |
| --- | --- | --- |
| Capteur muet | Décision sur données obsolètes | bloquer automatisme, alerte maintenance |
| Valeur aberrante | Déclenchement injustifié | ignorer mesure isolée, demander confirmation |
| Actionneur indisponible | Conditions non corrigées | alerte critique, passage manuel |
| Perte MQTT | Pas de supervision siège | décision locale maintenue, synchronisation au retour |
| Perte base pays | Historique incomplet | reprise d’insertion ou buffer local selon matériel |
| Température/humidité dangereuse | Détérioration du café | alerte urgente, intervention humaine |

## Sécurités

Les sécurités minimales à prévoir sont :

- seuils maximum et minimum absolus ;
- temporisation entre deux changements d’état pour éviter les oscillations ;
- durée maximale d’activation d’un actionneur ;
- bouton ou commande logicielle d’arrêt d’urgence ;
- mode manuel prioritaire sur le mode automatique ;
- journalisation de chaque décision ;
- notification si un actionneur ne produit pas d’effet mesurable ;
- double confirmation sur valeurs incohérentes.

## Modes de fonctionnement

| Mode | Description | Usage |
| --- | --- | --- |
| Automatique | Le système décide et pilote les actionneurs | exploitation normale |
| Manuel | Un opérateur pilote les actionneurs | maintenance, incident, reprise |
| Surveillance seule | Mesures et alertes sans action automatique | phase pilote ou entrepôt non équipé |
| Dégradé | Capteurs ou actionneurs partiellement indisponibles | sécurité et continuité minimale |

## Données complémentaires à stocker

Pour tracer la phase 2, ajouter une table ou collection `automation_events` :

| Champ | Description |
| --- | --- |
| `id` | identifiant de l’événement |
| `warehouse_id` | entrepôt concerné |
| `mode` | automatique, manuel, surveillance, dégradé |
| `trigger_type` | température basse, humidité haute, incident, manuel |
| `action` | chauffage, ventilation, humidification, arrêt |
| `started_at` | début d’action |
| `ended_at` | fin d’action |
| `operator_id` | utilisateur si action manuelle |
| `result` | corrigé, échec, annulé |

## Indicateurs de réussite

- temps moyen de retour dans la plage cible ;
- nombre d’alertes critiques par semaine ;
- nombre de passages en mode manuel ;
- taux de disponibilité capteurs/actionneurs ;
- nombre de lots avec conditions hors plage ;
- impact sur les pertes qualité.

## Déploiement progressif

1. Phase pilote sur un entrepôt Brésil.
2. Surveillance seule avec calcul de décision, sans action automatique.
3. Activation actionneurs en mode manuel assisté.
4. Activation automatique sur plages limitées.
5. Extension aux autres entrepôts après validation qualité et sécurité.
