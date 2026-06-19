# Configuration ESP32 FutureKawa – à adapter avant de flasher

# WiFi
WIFI_SSID = "OnePlus 10 Pro 5G"
WIFI_PASSWORD = "partager"
WIFI_TIMEOUT_S = 15

# MQTT broker – IP ou hostname de la machine qui fait tourner le docker-compose
MQTT_BROKER = "192.168.1.53"
MQTT_PORT = 1883
MQTT_CLIENT_ID = "esp32-futurekawa-BR-WH-01"

# Identité du capteur
WAREHOUSE_ID = "BR-WH-01"   # préfixe 2 lettres = country code (BR / EC / CO)

# Broche GPIO connectée au DATA du DHT22
DHT_PIN = 5

# Intervalle entre deux mesures (secondes)
INTERVAL = 30
