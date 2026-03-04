# Backend Pays – FutureKawa (Brésil)

Backend local **Node.js** + **PostgreSQL** pour le pays démo **Brésil** : API REST (lots, mesures), abonnement MQTT, service d’**alertes par cron** avec envoi d’**emails**.

## Stack

- **Node.js** (Express), **PostgreSQL**, **Mosquitto** (MQTT)
- Alertes : **node-cron** + **nodemailer** (pas Node-RED)

## Démarrage

### Avec Docker Compose (recommandé)

```bash
cd backend-pays
docker compose up
```

- API : http://localhost:3000  
- Santé : http://localhost:3000/health  
- PostgreSQL : localhost:5432 (user `futurekawa`, DB `futurekawa_br`)  
- MQTT : localhost:1883  

### En local (sans Docker)

1. PostgreSQL et Mosquitto démarrés localement.
2. Créer la base et exécuter `scripts/init-db.sql`.
3. Copier `.env.example` vers `.env` et adapter (PG_*, MQTT_BROKER_URL, SMTP pour les emails).
4. `npm install && npm start`

## API (aperçu)

- `GET /health` – santé
- `GET /api/lots` – liste des lots (tri FIFO par défaut)
- `POST /api/lots` – créer un lot (body : warehouse_id, storage_date, status?)
- `GET /api/lots/:id` – détail lot
- `GET /api/lots/:id/measurements` – mesures (courbes) depuis la date de stockage du lot
- `POST /api/measurements` – ingestion mesure (warehouse_id, temperature, humidity, timestamp?)
- `GET /api/measurements?warehouse_id=BR-WH-01` – historique mesures
- `GET /api/alerts` – alertes (conditions hors plage, lots > 365 jours) pour le siège

## Alertes (cron)

Le service exécute un job selon `CRON_ALERT_SCHEDULE` (défaut : toutes les 5 min) pour :

1. **Conditions hors plage** : dernières mesures par entrepôt hors tolérance (Brésil : 29±3°C, 55±2%) → email.
2. **Lots > 365 jours** : lots non expédiés avec `storage_date` > 1 an → email.

Config email : voir `.env.example` (SMTP_*, ALERT_EMAIL_TO).
