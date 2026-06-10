# Voir des données en démo – FutureKawa

Quand vous lancez la stack avec `docker compose up`, la base est vide : aucun lot ni mesure. Voici **trois façons** d’afficher des données dans l’interface (http://localhost:4000).

---

## Méthode 1 : Script de seed (recommandé, le plus simple)

Un script Node enregistre des **lots** et des **mesures** dans le backend Brésil.

1. **Conteneurs déjà lancés** (depuis la racine du projet) :
   ```bash
   docker compose up -d
   ```

2. **Lancer le seed** (Node 18+ sur votre machine) :
   ```bash
   node scripts/seed-demo.js
   ```
   Avec la stack globale, le backend Brésil est exposé sur le port 3002. Si vous utilisez un autre port :
   ```bash
   BACKEND_URL=http://localhost:3002 node scripts/seed-demo.js
   ```

3. **Rafraîchir la page** http://localhost:4000 :
   - Onglet **Brésil** : vous devriez voir **3 lots** (triés par date de stockage, FIFO).
   - Cliquez sur un lot : les **courbes température / humidité** s’affichent (environ 90 points sur 30 jours).
   - En bas, la section **Alertes** peut rester vide sauf si vous avez des lots > 1 an ou des mesures hors plage.

Résumé : **`node scripts/seed-demo.js`** puis rafraîchir l’app.

---

## Méthode 2 : Appels API à la main (curl)

Avec la stack globale, le backend **Brésil** est exposé sur **http://localhost:3002**. Si vous lancez `backend-pays/docker-compose.yml` seul, il est exposé sur **http://localhost:3000**. Les exemples ci-dessous utilisent la stack globale.

### Créer un lot

```bash
curl -X POST http://localhost:3002/api/lots \
  -H "Content-Type: application/json" \
  -d '{"warehouse_id":"BR-WH-01","storage_date":"2025-02-20","status":"conforme"}'
```

- `warehouse_id` doit être **BR-WH-01** (créé au premier démarrage par le script SQL).
- `storage_date` : date d’entrée en stock (format AAAA-MM-JJ).
- `status` : `conforme`, `alerte` ou `périmé`.

### Envoyer une mesure (température / humidité)

```bash
curl -X POST http://localhost:3002/api/measurements \
  -H "Content-Type: application/json" \
  -d '{"warehouse_id":"BR-WH-01","temperature":29,"humidity":55,"timestamp":"2025-03-04T10:00:00Z"}'
```

- `timestamp` est optionnel (défaut = maintenant).
- Pour qu’une mesure apparaisse dans la **courbe d’un lot**, il faut que `timestamp` soit **≥** à la `storage_date` de ce lot, et que `warehouse_id` soit celui du lot (ici BR-WH-01).

Après quelques lots et mesures, rafraîchir http://localhost:4000 et sélectionner Brésil puis un lot.

---

## Méthode 3 : Simulateur MQTT (comme les capteurs réels)

Un script Python envoie des relevés **température / humidité** au broker MQTT. Le backend Brésil est abonné à ce broker et enregistre les messages en base.

1. **Installer la dépendance** (une fois) :
   ```bash
   pip install paho-mqtt
   # ou depuis le dossier du simulateur :
   cd iot/simulator && pip install -r requirements.txt
   ```

2. **Au moins un lot doit exister** pour l’entrepôt BR-WH-01 (sinon la liste des lots sera vide). Créer un lot une fois avec la méthode 1 ou 2 :
   ```bash
   curl -X POST http://localhost:3002/api/lots \
     -H "Content-Type: application/json" \
     -d '{"warehouse_id":"BR-WH-01","storage_date":"2025-02-01","status":"conforme"}'
   ```

3. **Lancer le simulateur** (broker MQTT sur le port 1883) :
   ```bash
   cd iot/simulator
   python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --interval 15
   ```
   - Il envoie une mesure toutes les 15 secondes (valeurs dans la plage Brésil).
   - Pour tester les **alertes** (conditions hors plage) :
     ```bash
     python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --out-of-range
     ```

4. **Dans l’interface** : rafraîchir, ouvrir Brésil, sélectionner le lot → les nouvelles mesures apparaissent dans les courbes au fil du temps.

À noter : le simulateur **ne crée pas** de lots, il ne fait qu’ajouter des mesures pour un `warehouse_id` donné. D’où l’importance d’avoir créé au moins un lot pour BR-WH-01 avant.

---

## Récapitulatif

| Objectif                         | Action |
|----------------------------------|--------|
| Voir tout de suite des données   | `node scripts/seed-demo.js` puis rafraîchir http://localhost:4000 |
| Ajouter des lots/mesures à la main | `curl` vers http://localhost:3002 avec la stack globale (voir Méthode 2) |
| Simuler des capteurs en continu  | Créer un lot pour BR-WH-01, puis lancer `iot/simulator/mqtt_publisher.py` |

L’interface (http://localhost:4000) lit les données via le **backend central** (port 4000), qui lui-même interroge le backend **Brésil** dans le réseau Docker. Dès que des lots et mesures existent en base Brésil, ils s’affichent après un rafraîchissement de la page.
