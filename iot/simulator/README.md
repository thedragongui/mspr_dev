# Simulateur IoT – FutureKawa

En l’absence des balises IoT réelles, ce dossier permet de :

1. **Publier des mesures sur le broker MQTT** (script `mqtt_publisher.py`) avec des valeurs cohérentes par pays (Brésil, Équateur, Colombie) et optionnellement hors plage pour tester les alertes.
2. **Utiliser les jeux de données** dans `seed_data/` pour alimenter l’API REST d’ingestion ou un script de seed en base.

## Format des messages

Payload JSON aligné avec le backend (MQTT et REST) :

```json
{
  "warehouse_id": "BR-WH-01",
  "temperature": 28.5,
  "humidity": 54,
  "timestamp": "2025-03-04T10:30:00Z"
}
```

## Prérequis

- Python 3.x
- `paho-mqtt` : `pip install paho-mqtt`

## Utilisation du simulateur MQTT

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --interval 15
```

Pour déclencher volontairement des alertes :

```bash
python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01 --out-of-range
```

- Broker par défaut : `localhost:1883`
- Topic utilisé : `futurekawa/{country_code}/warehouse/{warehouse_id}/sensors/temperature_humidity`
- Options : plage normale ou hors plage pour déclencher les alertes.

Voir `EBAUCHE_PROJET.md` pour les seuils par pays (température, humidité, tolérances).
