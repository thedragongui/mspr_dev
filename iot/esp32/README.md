# ESP32 DHT22 → MQTT – FutureKawa

Code MicroPython pour lire le capteur DHT22 et publier les mesures
température/humidité sur le broker MQTT du projet.

---

## 1. Câblage

### Schéma

```
DHT22 (module 3 broches)          ESP32-C3 Super Mini
┌─────────────┐                   ┌──────────────────┐
│  VCC  ───────────────────────── │  3V3             │
│  DATA ───────────────────────── │  GPIO4           │
│  GND  ───────────────────────── │  GND             │
└─────────────┘                   └──────────────────┘
```

> **Note :** Le module DHT22 avec boîtier bleu intègre déjà la résistance
> pull-up de 10 kΩ sur la broche DATA. Pas besoin d'en ajouter une.

### En pratique sur la breadboard

| Fil    | DHT22 module | ESP32         |
|--------|-------------|---------------|
| Rouge  | VCC         | 3V3           |
| Blanc  | DATA        | GPIO4 (pin 4) |
| Noir   | GND         | GND           |

> Vérifiez que le fil noir (GND) est bien branché : sans lui le capteur ne
> fonctionne pas même si la LED de l'ESP32 s'allume.

---

## 2. Installation de MicroPython sur l'ESP32

### 2.1 Télécharger le firmware

Rendez-vous sur https://micropython.org/download/ESP32_GENERIC_C3/ et
téléchargez le dernier `.bin` stable pour ESP32-C3.

Si vous avez un autre modèle d'ESP32, choisissez le firmware correspondant
sur https://micropython.org/download/

### 2.2 Flasher

```bash
pip install esptool

# Effacer la flash (une seule fois)
esptool.py --port /dev/ttyUSB0 erase_flash

# Flasher MicroPython
esptool.py --port /dev/ttyUSB0 --baud 460800 \
  write_flash -z 0x0 ESP32_GENERIC_C3-20241129-v1.24.1.bin
```

Remplacez `/dev/ttyUSB0` par le port de votre ESP32 (sur macOS : `/dev/cu.usbserial-*`).

---

## 3. Installer la bibliothèque umqtt

Connectez-vous au REPL de l'ESP32 (via `mpremote`, Thonny, ou minicom) :

```python
import network, time

wlan = network.WLAN(network.STA_IF)
wlan.active(True)
wlan.connect("VOTRE_SSID", "VOTRE_MOT_DE_PASSE")
time.sleep(5)

import mip
mip.install("umqtt.simple")
```

---

## 4. Configuration

Modifiez `config.py` avant de l'uploader :

```python
WIFI_SSID     = "NomDuReseau"
WIFI_PASSWORD = "MotDePasse"
MQTT_BROKER   = "192.168.1.100"   # IP de votre machine (docker-compose)
WAREHOUSE_ID  = "BR-WH-01"        # BR / EC / CO selon le pays
DHT_PIN       = 4                  # GPIO connecté au DATA du DHT22
INTERVAL      = 30                 # secondes entre chaque mesure
```

> **Trouver l'IP du broker :** sur la machine qui héberge le `docker-compose`,
> lancez `ip addr` (Linux) ou `ipconfig` (Windows) et notez l'IP locale.

---

## 5. Uploader les fichiers

```bash
pip install mpremote

# Uploader la configuration et le code principal
mpremote connect /dev/ttyUSB0 cp config.py :config.py
mpremote connect /dev/ttyUSB0 cp main.py :main.py

# Redémarrer l'ESP32
mpremote connect /dev/ttyUSB0 reset
```

L'ESP32 exécute automatiquement `main.py` au démarrage.

---

## 6. Vérifier que ça fonctionne

### Logs série (REPL)

```
WiFi: connexion à MonReseau ...
WiFi OK – ('192.168.1.42', '255.255.255.0', '192.168.1.1', '8.8.8.8')
NTP synchronisé
Topic MQTT: futurekawa/BR/warehouse/BR-WH-01/sensors/temperature_humidity
MQTT connecté à 192.168.1.100:1883
Publié: {"warehouse_id": "BR-WH-01", "temperature": 28.4, "humidity": 54.2, "timestamp": "2026-06-19T10:30:00Z"}
```

### Écouter le broker MQTT

```bash
mosquitto_sub -h localhost -t "futurekawa/#" -v
```

### Vérifier en base

```bash
# Via l'API backend-pays
curl http://localhost:3000/api/measurements
```

---

## 7. Dépannage

| Symptôme | Cause probable | Solution |
|---|---|---|
| `WiFi: timeout` | SSID/mot de passe erroné | Vérifier `config.py` |
| `DHT22 erreur` | Mauvais câblage | Vérifier GND et GPIO4 |
| `MQTT reconnexion` | IP broker incorrecte ou broker arrêté | Vérifier `MQTT_BROKER` et `docker-compose up` |
| Pas de données en base | Topic ne correspond pas | Vérifier `COUNTRY_CODE` dans le `.env` du backend |

---

## 8. Topic et format

Le code publie sur :
```
futurekawa/{CC}/warehouse/{WAREHOUSE_ID}/sensors/temperature_humidity
```

Payload JSON :
```json
{
  "warehouse_id": "BR-WH-01",
  "temperature": 28.4,
  "humidity": 54.2,
  "timestamp": "2026-06-19T10:30:00Z"
}
```

Ce format est identique à celui du simulateur Python (`iot/simulator/mqtt_publisher.py`)
et est directement consommé par `backend-pays/src/services/mqttSubscriber.js`.
