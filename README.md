# FutureKawa – Suivi stocks et conditions de stockage (MSPR TPRE814)

Solution applicative de suivi des stocks et de surveillance des conditions de stockage (température, humidité) pour les entrepôts FutureKawa (Brésil, Équateur, Colombie), avec architecture distribuée et intégration IoT (MQTT).

**Stack** : Backend **Node.js** (Express), base **PostgreSQL**, pays démo **Brésil**, alertes par **cron + email** (service dédié dans le backend).

## Contenu du dépôt

| Dossier / Fichier   | Description                                                                                 |
| ------------------- | ------------------------------------------------------------------------------------------- |
| `EBAUCHE_PROJET.md` | Ébauche du projet : synthèse du sujet, stratégie de simulation IoT, architecture, livrables |
| `backend-pays/`     | Backend local d’un pays (API REST, base SQL, broker MQTT, alertes) – conteneurisé           |
| `backend-central/`  | Backend siège : agrégation des données des backends pays                                    |
| `frontend/`         | Application Web (React) : lots, courbes temp/humidité, alertes                              |
| `iot/`              | Code microcontrôleur (ESP32) + simulateur MQTT et jeux de données pour démo sans balises    |
| `docs/`             | Documentation technique et utilisateur                                                      |
| `jenkins/`          | Pipelines CI/CD (Jenkinsfile)                                                               |
| `livrables-phase2/` | Schéma automatisation + questionnaire interview phase 2                                     |

## Démarrage rapide

### Stack globale (recommandé)

À la racine du projet :

```bash
docker compose up --build
```

Puis ouvrir **http://localhost:4000** : interface web (frontend + API central). Dans la stack globale, l’API Brésil est publiée sur **http://localhost:3002** et tourne sur le port 3000 en interne ; PostgreSQL et MQTT sont démarrés automatiquement.

### Backend pays seul (développement)

```bash
cd backend-pays && docker compose up
```

### Voir des données en démo

Sans données, l’interface affiche des listes vides. Pour remplir la base rapidement :

```bash
node scripts/seed-demo.js
```

Puis rafraîchir http://localhost:4000. **Guide détaillé** : [docs/DEMO_DONNEES.md](docs/DEMO_DONNEES.md) (seed, curl, simulateur MQTT).

### Simulation IoT

Voir `iot/simulator/README.md` pour envoyer des données fictives (MQTT ou API REST). Avec la stack globale, le simulateur MQTT doit cibler `localhost:1883`.

## Simulation des données IoT

En l’absence des balises IoT réelles, le projet prévoit :

1. **API REST** `POST /api/measurements` pour ingérer des mesures (même format que MQTT).
2. **Simulateur MQTT** dans `iot/simulator/` pour publier des relevés sur le broker local.
3. **Jeux de données** (seed) pour remplir l’historique et tester les courbes.

Détails et format des payloads : voir `EBAUCHE_PROJET.md` section 2.

## Références

- Sujet MSPR : `25-26 I1 EISI - Sujet MSPR TPRE814.pdf`
- Technologies : Node.js (Express), PostgreSQL, React, Chart.js, Mosquitto (MQTT), Docker, Jenkins, OpenAPI
