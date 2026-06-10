# Module IoT et MQTT – FutureKawa

Le module IoT sert à remonter automatiquement les conditions de stockage des entrepôts : température et humidité. Le prototype fonctionne avec un simulateur MQTT et prépare l’intégration d’un microcontrôleur de type ESP32.

## Objectifs

- Relever température et humidité par entrepôt.
- Publier les mesures vers un broker MQTT local au pays.
- Persister les mesures dans PostgreSQL via le backend pays.
- Rendre les données consultables dans l’interface siège.
- Déclencher des alertes si les seuils pays ne sont pas respectés.

## Architecture IoT

```text
Capteur DHT11/DHT22
      |
      v
Microcontrôleur ESP32 ou simulateur Python
      |
      v
Broker MQTT Mosquitto local
      |
      v
Subscriber backend pays
      |
      v
Table PostgreSQL measurements
      |
      v
Backend central + frontend
```

## Matériel cible

| Élément | Rôle |
| --- | --- |
| ESP32 | Connexion Wi-Fi et publication MQTT |
| DHT11 ou DHT22 | Mesure température/humidité |
| Breadboard | Prototype de câblage |
| Résistance 10 kΩ | Pull-up data selon capteur |
| Alimentation USB | Alimentation du microcontrôleur |

## Câblage cible ESP32 / DHT

| Capteur DHT | ESP32 |
| --- | --- |
| VCC | 3V3 |
| GND | GND |
| DATA | GPIO 4 |

Une résistance de pull-up 10 kΩ est placée entre VCC et DATA si le module DHT utilisé ne l’intègre pas déjà.

## Topics MQTT

Format :

```text
futurekawa/{country_code}/warehouse/{warehouse_id}/sensors/temperature_humidity
```

Exemples :

```text
futurekawa/BR/warehouse/BR-WH-01/sensors/temperature_humidity
futurekawa/EC/warehouse/EC-WH-01/sensors/temperature_humidity
futurekawa/CO/warehouse/CO-WH-01/sensors/temperature_humidity
```

Le backend pays Brésil s’abonne par défaut à :

```text
futurekawa/BR/warehouse/+/sensors/temperature_humidity
```

## Payload

Le payload MQTT est identique au payload REST de `POST /api/measurements`.

```json
{
  "warehouse_id": "BR-WH-01",
  "temperature": 29.0,
  "humidity": 55.0,
  "timestamp": "2026-06-08T10:00:00Z"
}
```

| Champ | Type | Obligatoire | Description |
| --- | --- | --- | --- |
| `warehouse_id` | string | oui | Identifiant de l’entrepôt |
| `temperature` | number | oui | Température en °C |
| `humidity` | number | oui | Humidité relative en % |
| `timestamp` | ISO 8601 | non | Date de mesure ; si absent, le backend utilise la date courante |

## Fréquence et qualité de service

- Fréquence cible prototype : 15 secondes en démonstration.
- Fréquence cible production : 5 minutes, à ajuster selon consommation énergétique et besoin métier.
- QoS MQTT recommandé : `1`, afin d’obtenir au moins une livraison au broker.
- Retained message : désactivé pour éviter de rejouer une ancienne mesure comme mesure courante.

## Simulateur MQTT

Le simulateur remplace le microcontrôleur pendant la démo.

Installation :

```bash
cd iot/simulator
pip install -r requirements.txt
```

Publication normale :

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --interval 15
```

Publication hors plage pour tester les alertes :

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --out-of-range
```

Le script publie sur le topic correspondant au préfixe du `warehouse_id` et génère des valeurs cohérentes avec les seuils du pays.

## Stratégie de reconnexion cible

Pour le microcontrôleur réel :

1. Connexion Wi-Fi au démarrage.
2. Connexion MQTT au broker local.
3. Lecture capteur.
4. Publication JSON.
5. Si Wi-Fi ou MQTT indisponible : attente progressive puis reconnexion.
6. En cas d’échec capteur : publication ignorée et erreur locale affichée sur le port série.

Pseudo-code :

```text
setup:
  connecter_wifi()
  connecter_mqtt()

loop:
  si wifi_deconnecte: reconnecter_wifi()
  si mqtt_deconnecte: reconnecter_mqtt()
  lire_temperature_humidite()
  si lecture_valide:
    publier_json(topic, payload, qos=1)
  attendre(intervalle)
```

## Gestion des erreurs

| Erreur | Comportement attendu |
| --- | --- |
| Payload JSON invalide | Le subscriber log l’erreur et ignore le message |
| Champ obligatoire absent | Le message n’est pas inséré |
| Entrepôt inconnu | La mesure peut être reçue mais ne sera pas visible sur un lot sans entrepôt cohérent |
| Broker indisponible | Le device tente une reconnexion |
| Base indisponible | Le backend log l’erreur d’insertion |

## Sécurité

Pour la démonstration, Mosquitto est exposé localement sans authentification. En production, il faut ajouter :

- authentification MQTT par utilisateur/mot de passe ou certificat ;
- TLS entre device et broker ;
- ACL par topic ;
- rotation des secrets ;
- filtrage réseau entre broker et backend pays.

## Validation

1. Lancer la stack : `docker compose up --build`.
2. Créer au moins un lot sur `BR-WH-01`.
3. Lancer le simulateur.
4. Vérifier que les mesures apparaissent dans `GET /api/measurements`.
5. Ouvrir `http://localhost:4000`, pays Brésil, lot concerné.
6. Vérifier les courbes et alertes.
