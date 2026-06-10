# Architecture – FutureKawa

FutureKawa doit suivre les stocks de café vert et les conditions de stockage dans plusieurs pays. L’architecture retenue sépare les responsabilités entre des backends locaux par pays et un backend central siège qui consolide les informations pour l’interface Web.

## Vue d’ensemble

```text
Utilisateurs siège
      |
      v
Frontend React servi par le backend central
      |
      v
Backend central siège
      |
      +-- API backend Brésil réel
      |      +-- PostgreSQL Brésil
      |      +-- Broker MQTT local
      |      +-- Subscriber MQTT
      |      +-- Service cron d'alertes email
      |
      +-- API backend Équateur configurable
      |
      +-- API backend Colombie configurable
```

La démonstration livre un backend pays complet pour le Brésil. Les pays Équateur et Colombie sont prévus dans le modèle et peuvent être branchés avec `BACKEND_EC_URL` et `BACKEND_CO_URL`. En absence d’URL, le backend central utilise des données mockées pour conserver une démonstration multi-pays.

## Composants

| Composant | Rôle | Technologie |
| --- | --- | --- |
| Frontend siège | Consultation métier : pays, lots, courbes, alertes | React, TypeScript, Recharts |
| Backend central | Agrégation des données pays et service du frontend buildé | Node.js, Express |
| Backend pays | API locale, ingestion mesures, alertes | Node.js, Express |
| Base pays | Persistance entrepôts, lots, mesures | PostgreSQL |
| Broker MQTT | Réception des messages capteurs | Eclipse Mosquitto |
| Subscriber MQTT | Conversion message MQTT vers insertion SQL | Node.js, `mqtt` |
| Alerting | Détection hors plage et lots > 365 jours | `node-cron`, `nodemailer` |
| Simulateur IoT | Prototype sans matériel | Python, `paho-mqtt` |
| CI/CD | Build, tests, artefacts | Jenkins, Docker Compose |

## Flux principaux

### Consultation siège

1. L’utilisateur ouvre `http://localhost:4000`.
2. Le frontend appelle le backend central sur `/api/countries`.
3. Le backend central interroge les backends pays configurés.
4. Les lots, mesures et alertes sont retournés au frontend.
5. L’utilisateur visualise les lots FIFO, les courbes et les statuts.

### Création et suivi d’un lot

1. Le backend pays expose `POST /api/lots`.
2. Le lot est associé à un entrepôt, une date de stockage, un statut, une variété et un poids.
3. `GET /api/lots` retourne les lots triés par `storage_date ASC` pour respecter une lecture FIFO.
4. Le détail d’un lot utilise `GET /api/lots/:id/measurements` pour afficher les mesures liées à l’entrepôt depuis la date de stockage.

### Ingestion température/humidité

Deux chemins alimentent la même table `measurements` :

- REST : `POST /api/measurements` pour les tests et imports.
- MQTT : topic `futurekawa/{country}/warehouse/{warehouse_id}/sensors/temperature_humidity`, consommé par le subscriber.

Le payload métier est identique dans les deux cas :

```json
{
  "warehouse_id": "BR-WH-01",
  "temperature": 29,
  "humidity": 55,
  "timestamp": "2026-06-08T10:00:00Z"
}
```

## API centrale

| Route | Description |
| --- | --- |
| `GET /api/health` | Santé du backend central |
| `GET /api/countries` | Liste des pays suivis |
| `GET /api/countries/:countryId/lots` | Lots d’un pays |
| `GET /api/countries/:countryId/lots/:lotId` | Détail d’un lot |
| `GET /api/countries/:countryId/lots/:lotId/measurements` | Historique de mesures d’un lot |
| `GET /api/countries/:countryId/alerts` | Alertes d’un pays |

## API pays

| Route | Description |
| --- | --- |
| `GET /health` | Santé du backend pays |
| `GET /api/lots` | Liste FIFO des lots |
| `POST /api/lots` | Création d’un lot |
| `GET /api/lots/:id` | Détail d’un lot |
| `GET /api/lots/:id/measurements` | Mesures rattachées au lot |
| `POST /api/measurements` | Ingestion REST d’une mesure |
| `GET /api/measurements` | Consultation filtrée des mesures |
| `GET /api/alerts` | Alertes conditions et stockage long |

## Modèle de données

| Table | Données clés |
| --- | --- |
| `warehouses` | identifiant entrepôt, pays, nom |
| `lots` | identifiant, entrepôt, date stockage, statut, variété, poids |
| `measurements` | entrepôt, température, humidité, date mesure, source `mqtt` ou `rest` |

Les alertes ne sont pas stockées dans une table dédiée dans le prototype : elles sont calculées à la demande et envoyées par email par le service cron si la configuration SMTP est présente.

## Règles métier

| Pays | Température cible | Humidité cible | Tolérance température | Tolérance humidité |
| --- | ---: | ---: | ---: | ---: |
| Brésil | 29 °C | 55 % | ±3 °C | ±2 % |
| Équateur | 31 °C | 60 % | ±3 °C | ±2 % |
| Colombie | 26 °C | 80 % | ±3 °C | ±2 % |

Une alerte est levée si :

- la dernière mesure d’un entrepôt est hors plage ;
- un lot non expédié dépasse 365 jours de stockage.

## Justification des choix

- **Architecture distribuée** : chaque pays peut continuer à capter et stocker ses données localement, même si le siège est temporairement indisponible.
- **Backend central agrégateur** : le siège n’a pas besoin d’accéder directement aux bases pays ; il consomme des API REST stables.
- **PostgreSQL** : adapté aux données relationnelles de stocks, lots et historiques horodatés.
- **MQTT** : protocole léger et standard pour capteurs IoT.
- **Docker Compose** : environnement de démonstration reproductible en une commande.
- **React + Recharts** : interface rapide à maintenir avec visualisation temporelle des mesures.
- **Jenkins** : chaîne CI/CD conforme au cahier des charges et facile à démontrer.

## Robustesse et limites

Robustesse déjà présente :

- timeout côté backend central lors de l’appel aux backends pays ;
- endpoints santé ;
- Docker healthcheck PostgreSQL ;
- séparation entre ingestion REST et MQTT ;
- tests automatisés sur les contrats API ;
- calcul d’alerte indépendant du frontend.

Limites du prototype :

- un seul backend pays réel est livré pour la démonstration, le Brésil ;
- les alertes email nécessitent une configuration SMTP ;
- les données Équateur/Colombie sont mockées tant que leurs URLs backend ne sont pas configurées ;
- le prototype IoT est principalement simulé par MQTT, sauf ajout de code microcontrôleur matériel.

## Déploiement démonstration

Commande :

```bash
docker compose up --build
```

Accès :

- frontend et API centrale : `http://localhost:4000` ;
- API pays Brésil dans la stack globale : `http://localhost:3002` ;
- broker MQTT : `localhost:1883`.
