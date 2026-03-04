# Ébauche du projet FutureKawa – MSPR TPRE814

## 1. Synthèse du sujet

**FutureKawa** est une entreprise de caféiculture et logistique de café vert, avec des exploitations en **Brésil**, **Équateur** et **Colombie**. Le projet vise à mettre en place une solution de **suivi des stocks** et de **surveillance des conditions de stockage** (température, humidité) dans les entrepôts, avec une **architecture distribuée** (backends par pays + backend central siège) et une **intégration IoT** (capteurs → MQTT → persistance).

### Objectifs principaux

- Centraliser le suivi des stocks par pays et par entrepôt.
- Garantir la traçabilité des lots (ID unique, pays, exploitation, date de stockage, statut).
- Surveiller température/humidité via relevés automatisés (IoT).
- Détecter et signaler les situations à risque (dérives, lots > 365 jours).
- Préparer une phase 2 : automatisation des équipements (chauffage, aération, humidification).

### Contraintes techniques

- **Backend + frontend** (consultation et pilotage).
- **IoT** : protocole **MQTT**, broker local par pays.
- **Persistance** : base **SQL** (PostgreSQL ou MariaDB suggérés).
- **Architecture** : backends locaux par pays + backend central siège ; déploiement **conteneurisé** (Docker / Docker Compose).
- **Qualité** : documentation, tests, **CI/CD (Jenkins)**.

---

## 2. Stratégie de simulation des données IoT (sans balises réelles)

Comme les balises IoT ne sont pas encore disponibles, il faut **simuler** les relevés température/humidité et préparer les APIs pour les recevoir plus tard.

### 2.1 Options retenues pour la phase prototype

| Option                                | Description                                                                                                                                                                                                                                 | Avantage                                                                                                                                          |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| **A. API REST “ingestion”**           | Endpoint REST (ex. `POST /api/measurements`) acceptant le même format que les messages MQTT (JSON : `temperature`, `humidity`, `warehouse_id`, `timestamp`). Un script ou outil (Postman, curl, script Python) envoie des mesures simulées. | Réutilisable tel quel quand les vrais capteurs enverront via un bridge MQTT→HTTP ou un service qui publie en MQTT ; pas de changement de contrat. |
| **B. Publisher MQTT simulé**          | Un petit programme (Python/Node) qui se connecte au broker MQTT local et publie sur les mêmes topics que le futur device, avec des valeurs aléatoires dans les plages définies (ou légèrement hors plage pour tester les alertes).          | Valide toute la chaîne MQTT → backend sans matériel.                                                                                              |
| **C. Jeu de données statique + seed** | Fichiers JSON/CSV ou script de seed en base qui insère des mesures historiques (par entrepôt, par lot, sur plusieurs jours).                                                                                                                | Démo et tests reproductibles ; courbes déjà visibles dans le frontend.                                                                            |

**Recommandation** : mettre en place **A + B + C** :

- **C** : jeu de données de démo (seed au démarrage ou import).
- **B** : script “simulateur MQTT” pour démo live et tests d’intégration.
- **A** : API REST d’ingestion pour faciliter les tests et pour une éventuelle intégration future (bridge, autre source).

### 2.2 Format des données (aligné MQTT + REST)

Pour rester cohérent avec le futur device MQTT, un payload unique peut être défini, par exemple :

```json
{
  "warehouse_id": "BR-WH-01",
  "temperature": 28.5,
  "humidity": 54,
  "timestamp": "2025-03-04T10:30:00Z"
}
```

- **Topics MQTT** (ex.) : `futurekawa/{country_code}/warehouse/{warehouse_id}/sensors/temperature_humidity`
- **REST** : `POST /api/measurements` avec le même body (optionnel : `source: "mqtt" | "rest"` pour traçabilité).

### 2.3 Seuils par pays (rappel sujet)

| Pays     | Température cible | Humidité cible | Tolérance temp. | Tolérance humidité |
| -------- | ----------------- | -------------- | --------------- | ------------------ |
| Brésil   | 29 °C             | 55 %           | ±3 °C           | ±2 %               |
| Équateur | 31 °C             | 60 %           | ±3 °C           | ±2 %               |
| Colombie | 26 °C             | 80 %           | ±3 °C           | ±2 %               |

Les alertes “conditions non idéales” seront calculées à partir de ces plages. Le **simulateur** pourra générer des valeurs dans la plage normale et, sur demande (flag ou fichier de config), des valeurs hors plage pour tester les alertes et emails.

---

## 3. Architecture cible (ébauche)

### 3.1 Vue d’ensemble

```
                    ┌─────────────────────────────────────────────────────────┐
                    │                      SIÈGE (central)                     │
                    │  ┌─────────────┐    ┌──────────────────┐                 │
                    │  │  Frontend   │───▶│ Backend central  │                 │
                    │  │  Web (React)│    │ (API REST)       │                 │
                    │  └─────────────┘    └────────┬─────────┘                 │
                    │                              │ requêtes HTTP             │
                    └──────────────────────────────┼───────────────────────────┘
                                                   │
         ┌─────────────────────────────────────────┼─────────────────────────────────────────┐
         │                                         ▼                                         │
         │  ┌──────────────────┐  ┌──────────────────┐  ┌──────────────────┐                 │
         │  │ Backend Brésil   │  │ Backend Équateur │  │ Backend Colombie │   (ex. 1 pays   │
         │  │ - API REST       │  │ - API REST       │  │ - API REST       │     livré en     │
         │  │ - SQL            │  │ - SQL            │  │ - SQL            │     démo)        │
         │  │ - MQTT broker    │  │ - MQTT broker    │  │ - MQTT broker    │                 │
         │  │ - Subscriber     │  │ - Subscriber     │  │ - Subscriber     │                 │
         │  │ - Alertes (email)│  │ - Alertes (email)│  │ - Alertes (email)│                 │
         │  └────────┬─────────┘  └────────┬─────────┘  └────────┬─────────┘                 │
         │           │ MQTT                 │ MQTT                 │ MQTT                      │
         │           ▼                     ▼                     ▼                            │
         │  [Capteurs réels ou simulateur MQTT / API REST]                                      │
         └────────────────────────────────────────────────────────────────────────────────────┘
```

### 3.2 Backend “pays” (un pays livré en démo : **Brésil**)

- **Stack retenue** : **Node.js** (Express) + **PostgreSQL**.
- **Conteneurs** : app API Node.js, PostgreSQL, Mosquitto (MQTT). **Service d’alertes dédié** dans le backend : jobs **cron** + envoi d’emails (pas de Node-RED).
- **Fonctions** :
  - CRUD lots (id, pays, exploitation, entrepôt, date de stockage, statut).
  - Ingestion des mesures : **subscriber MQTT** qui écrit en base + **REST** `POST /api/measurements` (même contrat).
  - Exposer au siège : stocks, liste des lots (tri FIFO), mesures par lot/entrepôt, alertes.
- **Alertes** : service intégré au backend, déclenché par **cron** (ex. toutes les 5–10 min) :
  - Température/humidité hors plage du pays → enregistrement alerte + **email** au responsable d’exploitation.
  - Lot avec date de stockage > 365 jours → alerte + **email**.
  - Règles, seuils et fréquence documentés (voir livrable doc technique).

### 3.3 Backend central (siège)

- **Stack** : **Node.js** (Express), sans base métier propre (ou cache optionnel). Il appelle les APIs des backends pays.
- **Rôle** : agrégateur ; il appelle les APIs des backends pays.
- **Routes ex.** : `GET /api/countries`, `GET /api/countries/:id/warehouses`, `GET /api/countries/:id/lots`, `GET /api/countries/:id/lots/:lotId/measurements`, `GET /api/alerts`.
- **Résilience** : timeouts, retry, réponses partielles si un pays est indisponible (à documenter).

### 3.4 Frontend (siège)

- **Stack envisagée** : React (sujet), Chart.js pour les courbes température/humidité.
- **Écrans** : sélection pays/exploitation → liste des lots (triée par date de stockage) → détail d’un lot avec courbes temp/humidité ; vue alertes / statuts.
- **Données** : fournies par le backend central (donc consolidées).

### 3.5 Module IoT (livrable démo)

- **Avec matériel** : microcontrôleur (ex. ESP32) + capteur DHT11/DHT22, code (Arduino-ESP32 ou MicroPython) qui publie sur le broker MQTT local (même payload que ci‑dessus).
- **Sans matériel disponible** : le **simulateur MQTT** (option B) tient lieu de “prototype fonctionnel” pour la démo (réception et exploitation des données par le backend, persistées et consultables).

---

## 4. Structure de dépôt proposée

```
FutureKawa/
├── README.md
├── EBAUCHE_PROJET.md          # ce document
├── docker-compose.yml         # (optionnel) orchestration siège + 1 pays pour démo
├── docs/                      # documentation technique et utilisateur
│   ├── architecture.md
│   ├── iot-mqtt.md
│   ├── tests.md
│   └── utilisateur.md
├── backend-pays/              # backend “un pays” (ex. Brésil)
│   ├── Dockerfile
│   ├── docker-compose.yml     # API + DB + MQTT + alerting
│   ├── src/
│   ├── tests/
│   └── ...
├── backend-central/           # backend siège
│   ├── Dockerfile
│   ├── src/
│   ├── tests/
│   └── ...
├── frontend/                  # application web siège
│   ├── Dockerfile
│   ├── src/
│   └── ...
├── iot/                       # code microcontrôleur + simulateur
│   ├── esp32/                 # (ou micropython) code capteur réel
│   └── simulator/             # script MQTT + jeu de données
│       ├── mqtt_publisher.py  # simulateur MQTT
│       ├── seed_data/         # JSON/CSV pour seed
│       └── README.md
├── jenkins/                   # Jenkinsfile(s) et config CI/CD
└── livrables-phase2/          # schéma automatisation + questionnaire interview
    ├── schema-automatisation.md
    └── questionnaire-phase2.md
```

---

## 5. Mapping des livrables (sujet → ébauche)

| Livrable sujet                           | Réponse dans l’ébauche                                                                                 |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------ |
| Backend “un pays” conteneurisé           | `backend-pays/` + Docker Compose (API, SQL, MQTT, alertes, email) ; démarrage type `docker compose up` |
| Backend central + frontend siège         | `backend-central/`, `frontend/` ; frontend consomme l’API central qui agrège les pays                  |
| Prototype IoT                            | `iot/esp32/` (réel) + `iot/simulator/` (simulateur MQTT + API REST mock) pour démo sans balises        |
| Doc technique (architecture, IoT, tests) | `docs/` (architecture, iot-mqtt, tests)                                                                |
| CI/CD Jenkins                            | `jenkins/` avec Jenkinsfile(s) : build, tests, qualité, packaging Docker                               |
| Tests manuels                            | Commandes et jeux de données documentés dans `docs/tests.md` et README                                 |
| Code versionné Git                       | Structure ci‑dessus ; branches/commits cohérents ; README de prise en main                             |
| Doc utilisateur                          | `docs/utilisateur.md` (parcours, lots, courbes, alertes, FAQ)                                          |
| Schéma automatisation phase 2            | `livrables-phase2/schema-automatisation.md`                                                            |
| Questionnaire interview phase 2          | `livrables-phase2/questionnaire-phase2.md`                                                             |

---

## 6. Choix techniques retenus

| Élément            | Choix                                                                            |
| ------------------ | -------------------------------------------------------------------------------- |
| Backend            | **Node.js** (Express)                                                            |
| Base de données    | **PostgreSQL**                                                                   |
| Pays livrable démo | **Brésil**                                                                       |
| Alertes            | **Service dédié** dans le backend : **cron** + envoi d’**emails** (pas Node-RED) |

## 7. Prochaines étapes suggérées

1. **Implémenter** les squelettes backend-pays (Node.js + PostgreSQL + cron + email) et backend-central (Node.js).
2. **Implémenter** l’API d’ingestion des mesures (REST) et le subscriber MQTT avec le même contrat de données ; utiliser le **simulateur MQTT** et les **jeux de données seed**.
3. **Définir** le contrat d’API (OpenAPI) entre central et pays pour que le frontend et les tests soient stables.
4. **Mettre en place** Docker Compose pour un pays (Brésil) + central + frontend, puis Jenkins (build, tests, artefacts).
