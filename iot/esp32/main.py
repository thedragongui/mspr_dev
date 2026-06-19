"""
FutureKawa – ESP32 DHT22 → MQTT
Lit la température et l'humidité toutes les INTERVAL secondes
et publie sur le broker MQTT au format attendu par le backend-pays.

Payload : {"warehouse_id": ..., "temperature": ..., "humidity": ..., "timestamp": ...}
Topic   : futurekawa/{CC}/warehouse/{WAREHOUSE_ID}/sensors/temperature_humidity
"""
import dht
import machine
import network
import time
import json

try:
    import ntptime
    _HAS_NTP = True
except ImportError:
    _HAS_NTP = False

try:
    from umqtt.simple import MQTTClient
except ImportError:
    raise RuntimeError("umqtt.simple manquant – lancez : import mip; mip.install('umqtt.simple')")

import config

# ---------------------------------------------------------------------------
# WiFi
# ---------------------------------------------------------------------------

def _connect_wifi():
    wlan = network.WLAN(network.STA_IF)
    wlan.active(True)
    if wlan.isconnected():
        return wlan
    print("WiFi: connexion à", config.WIFI_SSID, "...")
    wlan.connect(config.WIFI_SSID, config.WIFI_PASSWORD)
    deadline = time.time() + config.WIFI_TIMEOUT_S
    while not wlan.isconnected():
        if time.time() > deadline:
            raise RuntimeError("WiFi: timeout – vérifiez SSID/mot de passe dans config.py")
        time.sleep(0.5)
    print("WiFi OK –", wlan.ifconfig())
    return wlan


def _ensure_wifi(wlan):
    if not wlan.isconnected():
        print("WiFi perdu – reconnexion…")
        _connect_wifi()

# ---------------------------------------------------------------------------
# NTP (horodatage UTC)
# ---------------------------------------------------------------------------

def _sync_ntp():
    if not _HAS_NTP:
        return
    for _ in range(3):
        try:
            ntptime.settime()
            print("NTP synchronisé")
            return
        except Exception as e:
            print("NTP erreur:", e)
            time.sleep(2)
    print("NTP échoué – les timestamps seront erronés jusqu'à synchro")


def _timestamp():
    t = time.gmtime()
    return "{:04d}-{:02d}-{:02d}T{:02d}:{:02d}:{:02d}Z".format(
        t[0], t[1], t[2], t[3], t[4], t[5]
    )

# ---------------------------------------------------------------------------
# MQTT
# ---------------------------------------------------------------------------

def _build_topic():
    country = config.WAREHOUSE_ID[:2].upper()
    return "futurekawa/{}/warehouse/{}/sensors/temperature_humidity".format(
        country, config.WAREHOUSE_ID
    )


def _connect_mqtt():
    client = MQTTClient(
        config.MQTT_CLIENT_ID,
        config.MQTT_BROKER,
        port=config.MQTT_PORT,
        keepalive=60,
    )
    client.connect()
    print("MQTT connecté à {}:{}".format(config.MQTT_BROKER, config.MQTT_PORT))
    return client


def _reconnect_mqtt():
    for attempt in range(1, 6):
        try:
            return _connect_mqtt()
        except Exception as e:
            print("MQTT reconnexion ({}/5):".format(attempt), e)
            time.sleep(5)
    raise RuntimeError("MQTT: impossible de se reconnecter après 5 tentatives")

# ---------------------------------------------------------------------------
# Boucle principale
# ---------------------------------------------------------------------------

def main():
    wlan = _connect_wifi()
    _sync_ntp()

    sensor = dht.DHT11(machine.Pin(config.DHT_PIN))
    topic = _build_topic()
    print("Topic MQTT:", topic)

    client = _connect_mqtt()
    last_ntp = time.time()

    while True:
        _ensure_wifi(wlan)

        # Resynchronisation NTP toutes les heures
        if time.time() - last_ntp > 3600:
            _sync_ntp()
            last_ntp = time.time()

        try:
            sensor.measure()
            temperature = round(sensor.temperature(), 1)
            humidity = round(sensor.humidity(), 1)
        except Exception as e:
            print("DHT22 erreur:", e)
            time.sleep(5)
            continue

        payload = json.dumps({
            "warehouse_id": config.WAREHOUSE_ID,
            "temperature": temperature,
            "humidity": humidity,
            "timestamp": _timestamp(),
        })

        try:
            client.publish(topic, payload, qos=1)
            print("Publié:", payload)
        except Exception as e:
            print("MQTT publish erreur:", e)
            client = _reconnect_mqtt()

        time.sleep(config.INTERVAL)


main()
