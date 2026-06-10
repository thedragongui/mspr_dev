# Plans de tests – FutureKawa

Ce plan couvre les vérifications nécessaires avant démonstration : contrats API, intégration Docker, ingestion IoT simulée, affichage Web et règles d’alerting.

## Objectifs

- Vérifier que le backend pays accepte et expose les lots, mesures et alertes.
- Vérifier que les mesures REST et MQTT utilisent le même contrat de payload.
- Vérifier que le frontend siège affiche les pays, les lots FIFO, les courbes température/humidité et les alertes.
- Vérifier que la stack est reproductible avec Docker Compose.
- Fournir des commandes simples utilisables en local et dans Jenkins.

## Typologie

| Type | Périmètre | Outil | Commande |
| --- | --- | --- | --- |
| Tests API unitaires | Contrats des routes lots/mesures/alertes | `node:test` | `cd backend-pays && npm test` |
| Contrôle syntaxe backend | Sources Node.js | `node --check` | voir commandes Jenkins |
| Typecheck frontend | React/TypeScript | `tsc` | `cd frontend && node node_modules/typescript/bin/tsc --noEmit` |
| Build frontend | Bundle Vite | Vite | `cd frontend && npm run build` |
| Intégration Docker | Orchestration siège + pays | Docker Compose | `docker compose config && docker compose up --build` |
| Recette API | Appels HTTP manuels | `curl` | scénarios ci-dessous |
| Recette IoT | Publication MQTT simulée | `iot/simulator/mqtt_publisher.py` | scénarios ci-dessous |

## Tests automatisés backend

Commande :

```bash
cd backend-pays
npm test
```

Cas couverts par `src/apiContracts.test.js` :

| ID | Cas | Donnée de test | Résultat attendu |
| --- | --- | --- | --- |
| API-01 | Rejet mesure incomplète | payload sans `humidity` | erreur 400 explicite |
| API-02 | Normalisation mesure REST | `temperature` et `humidity` sous forme texte | valeurs numériques et source `rest` |
| API-03 | Filtrage consultation mesures | `warehouse_id`, `from`, `to` | requête chronologique `ORDER BY measured_at ASC` |
| API-04 | Valeurs par défaut création lot | lot sans statut/date | statut `conforme`, date du jour, ID généré |
| API-05 | Seuils d’alerte Brésil | 29 °C / 55 % avec tolérances | bornes 26-32 °C et 53-57 % |

Dernière exécution locale réalisée le 08/06/2026 :

```text
# tests 5
# pass 5
# fail 0
```

## Scénarios de recette API

Prérequis :

```bash
docker compose up --build -d
```

Avec la stack globale actuelle, l’API pays Brésil est publiée sur `http://localhost:3002`. Si le backend pays est lancé seul depuis `backend-pays/`, utiliser `http://localhost:3000`.

Créer un lot :

```bash
curl -X POST http://localhost:3002/api/lots \
  -H "Content-Type: application/json" \
  -d '{"warehouse_id":"BR-WH-01","storage_date":"2026-05-01","status":"conforme","variety":"Arabica","weight_kg":1200}'
```

Résultat attendu : HTTP 201 et `{ "ok": true }`.

Publier une mesure REST :

```bash
curl -X POST http://localhost:3002/api/measurements \
  -H "Content-Type: application/json" \
  -d '{"warehouse_id":"BR-WH-01","temperature":29,"humidity":55,"timestamp":"2026-06-08T10:00:00Z"}'
```

Résultat attendu : HTTP 201 et mesure visible dans la consultation.

Consulter les mesures :

```bash
curl "http://localhost:3002/api/measurements?warehouse_id=BR-WH-01"
```

Résultat attendu : liste triée par `measured_at` croissant.

Consulter les alertes :

```bash
curl http://localhost:3002/api/alerts
```

Résultat attendu : objet contenant `conditions_out_of_range` et `lots_over_one_year`.

## Scénario de démo avec données

Le script de seed alimente le backend pays. Avec la stack globale, préciser l’URL publiée :

```bash
BACKEND_URL=http://localhost:3002 node scripts/seed-demo.js
```

Résultat attendu :

- création de plusieurs lots Brésil ;
- environ 93 mesures sur 30 jours ;
- données visibles dans l’interface `http://localhost:4000`.

## Scénario IoT MQTT

Prérequis :

- stack Docker active ;
- Python 3 ;
- dépendance `paho-mqtt`.

Commande :

```bash
cd iot/simulator
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --interval 15
```

Résultat attendu :

- publication d’un payload JSON sur le topic MQTT ;
- ingestion par le backend pays ;
- enregistrement en table `measurements` avec source `mqtt`.

Pour tester les alertes :

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --out-of-range
```

Résultat attendu : la route `/api/alerts` remonte une condition hors plage.

## Recette UI

| ID | Étape | Résultat attendu |
| --- | --- | --- |
| UI-01 | Ouvrir `http://localhost:4000` | Dashboard siège chargé |
| UI-02 | Vérifier les cartes pays | Brésil, Équateur, Colombie affichés |
| UI-03 | Ouvrir Brésil | Lots affichés par date de stockage croissante |
| UI-04 | Cliquer un lot | Courbes température/humidité visibles |
| UI-05 | Lire les alertes | Lots > 365 jours et valeurs hors plage compréhensibles |

## Gestion des anomalies

Chaque anomalie doit être notée avec :

- contexte de test ;
- commande exécutée ;
- résultat obtenu ;
- résultat attendu ;
- correction appliquée ;
- retest de confirmation.

## Intégration Jenkins

La pipeline Jenkins lance automatiquement :

- `npm test` dans `backend-pays` ;
- un contrôle syntaxique des backends ;
- le typecheck et le build frontend ;
- `docker compose config` ;
- `docker compose build`.

Voir [jenkins/README.md](../jenkins/README.md).
