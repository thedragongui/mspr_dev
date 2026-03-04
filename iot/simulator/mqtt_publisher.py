#!/usr/bin/env python3
"""
Simulateur MQTT FutureKawa – envoie des relevés température/humidity
vers le broker MQTT local (même format que les futurs capteurs).

Usage (exemple) :
  pip install paho-mqtt
  python mqtt_publisher.py --broker localhost --port 1883 --warehouse BR-WH-01

Options à ajouter : --out-of-range pour générer des valeurs hors plage (alertes).
"""
import argparse
import json
import random
import time
from datetime import datetime, timezone

try:
    import paho.mqtt.client as mqtt
except ImportError:
    print("Install: pip install paho-mqtt")
    raise

# Seuils par pays (sujet) – warehouse_id préfixe BR / EC / CO
TARGETS = {
    "BR": {"temp": 29, "humidity": 55},
    "EC": {"temp": 31, "humidity": 60},
    "CO": {"temp": 26, "humidity": 80},
}
TOLERANCE_TEMP = 3
TOLERANCE_HUMIDITY = 2


def payload(warehouse_id: str, out_of_range: bool = False) -> dict:
    prefix = warehouse_id[:2].upper() if len(warehouse_id) >= 2 else "BR"
    t = TARGETS.get(prefix, TARGETS["BR"])
    if out_of_range:
        temp = t["temp"] + random.uniform(TOLERANCE_TEMP + 1, TOLERANCE_TEMP + 3)
        humidity = t["humidity"] + random.uniform(TOLERANCE_HUMIDITY + 1, TOLERANCE_HUMIDITY + 5)
    else:
        temp = t["temp"] + random.uniform(-TOLERANCE_TEMP, TOLERANCE_TEMP)
        humidity = t["humidity"] + random.uniform(-TOLERANCE_HUMIDITY, TOLERANCE_HUMIDITY)
    return {
        "warehouse_id": warehouse_id,
        "temperature": round(temp, 1),
        "humidity": round(humidity, 1),
        "timestamp": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
    }


def main():
    ap = argparse.ArgumentParser(description="FutureKawa MQTT measurement simulator")
    ap.add_argument("--broker", default="localhost", help="MQTT broker host")
    ap.add_argument("--port", type=int, default=1883, help="MQTT broker port")
    ap.add_argument("--warehouse", default="BR-WH-01", help="Warehouse ID (e.g. BR-WH-01)")
    ap.add_argument("--interval", type=float, default=10.0, help="Seconds between publishes")
    ap.add_argument("--out-of-range", action="store_true", help="Generate values outside tolerance (for alerts)")
    args = ap.parse_args()

    topic = f"futurekawa/{args.warehouse[:2].upper()}/warehouse/{args.warehouse}/sensors/temperature_humidity"
    client = mqtt.Client()
    client.connect(args.broker, args.port, 60)
    client.loop_start()
    try:
        while True:
            data = payload(args.warehouse, out_of_range=args.out_of_range)
            client.publish(topic, json.dumps(data), qos=1)
            print(data)
            time.sleep(args.interval)
    except KeyboardInterrupt:
        pass
    finally:
        client.loop_stop()
        client.disconnect()


if __name__ == "__main__":
    main()
