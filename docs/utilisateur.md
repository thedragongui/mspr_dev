# Documentation utilisateur – FutureKawa

Cette documentation s’adresse aux responsables d’exploitation, responsables entrepôt, qualité et utilisateurs siège qui consultent l’état des stocks FutureKawa.

## Accès

Après démarrage de la stack de démonstration :

```bash
docker compose up --build
```

ouvrir :

```text
http://localhost:4000
```

L’interface affiche le tableau de bord siège.

## Tableau de bord siège

Le tableau de bord donne une vue consolidée :

- nombre total de lots ;
- nombre d’entrepôts suivis ;
- poids total stocké ;
- alertes actives ;
- cartes par pays : Brésil, Équateur, Colombie.

Chaque carte pays affiche :

- le nombre de lots ;
- le nombre de lots conformes, en alerte ou périmés ;
- les seuils température/humidité attendus ;
- un accès vers le détail pays.

## Consulter un pays

Depuis le tableau de bord, cliquer sur un pays.

La page pays présente :

- les seuils applicables ;
- la liste des lots ;
- le détail du lot sélectionné ;
- les courbes température/humidité ;
- les alertes métier.

Dans la démonstration, le Brésil utilise un backend pays réel. Les autres pays peuvent être alimentés par des données de démonstration tant que leurs backends ne sont pas configurés.

## Lire la liste des lots

Les lots sont affichés par date de stockage croissante. Cette lecture suit une logique FIFO : les lots les plus anciens sont visibles en premier afin de prioriser leur contrôle ou expédition.

Informations affichées :

- identifiant de lot ;
- entrepôt ;
- date de stockage ;
- statut ;
- variété ;
- poids.

Statuts possibles :

| Statut | Signification | Action attendue |
| --- | --- | --- |
| `conforme` | Lot dans un état normal | Surveillance standard |
| `alerte` | Lot nécessitant une attention | Vérifier conditions et qualité |
| `périmé` | Lot stocké trop longtemps ou marqué non conforme | Prioriser contrôle ou expédition |
| `expédié` | Lot sorti du stock | Aucune action de stockage |

## Consulter un lot

Cliquer sur un lot dans la liste.

La zone de détail affiche :

- date de stockage ;
- nombre de jours en stock ;
- dernière température ;
- dernière humidité ;
- évolution historique des mesures.

Si aucune mesure n’est disponible, vérifier que :

- le lot est associé au bon `warehouse_id` ;
- des mesures existent après la date de stockage du lot ;
- le simulateur MQTT ou le seed a été lancé.

## Lire les courbes température/humidité

La courbe température indique l’évolution des relevés en °C.

La courbe humidité indique l’évolution de l’humidité relative en %.

Les seuils de référence sont :

| Pays | Température | Humidité |
| --- | ---: | ---: |
| Brésil | 29 °C ±3 °C | 55 % ±2 % |
| Équateur | 31 °C ±3 °C | 60 % ±2 % |
| Colombie | 26 °C ±3 °C | 80 % ±2 % |

Une valeur hors plage doit déclencher une vérification opérationnelle :

- état du système de ventilation ;
- fermeture des portes ;
- fonctionnement des capteurs ;
- état du lot stocké ;
- besoin d’intervention qualité.

## Lire les alertes

Deux familles d’alertes sont affichées :

| Alerte | Cause | Action métier |
| --- | --- | --- |
| Conditions hors plage | Dernière mesure température ou humidité hors seuil | Vérifier entrepôt et corriger les conditions |
| Lot > 365 jours | Lot non expédié depuis plus d’un an | Prioriser contrôle qualité ou expédition |

Les alertes doivent être traitées par le responsable d’exploitation ou qualité selon les procédures internes.

## Alimenter la démo

Avec la stack globale, l’API pays Brésil est publiée sur `http://localhost:3002`.

Créer les données de démonstration :

```bash
BACKEND_URL=http://localhost:3002 node scripts/seed-demo.js
```

Puis rafraîchir `http://localhost:4000`.

## Simuler les capteurs

Depuis le dossier `iot/simulator` :

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --interval 15
```

Pour générer volontairement des alertes :

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --out-of-range
```

## FAQ

**Aucun lot n’apparaît dans Brésil.**
Lancer le script de seed ou créer un lot via l’API pays.

**Les courbes sont vides.**
Vérifier que des mesures existent pour le même entrepôt que le lot et après sa date de stockage.

**Les alertes restent vides.**
C’est normal si les mesures sont dans la plage et si aucun lot ne dépasse 365 jours.

**L’interface ne se charge pas.**
Vérifier que `docker compose up --build` est actif et que le port `4000` est disponible.

**Les emails d’alerte ne partent pas.**
Configurer les variables SMTP du backend pays : `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `ALERT_EMAIL_TO`.
