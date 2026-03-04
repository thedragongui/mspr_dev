/**
 * Abonnement MQTT – réception des mesures température/humidité et persistance en base.
 * Format payload : { warehouse_id, temperature, humidity, timestamp }
 */
const mqtt = require('mqtt');
const config = require('../config');
const db = require('../db');

let client = null;

function onMessage(topic, message) {
  try {
    const data = JSON.parse(message.toString());
    const { warehouse_id, temperature, humidity, timestamp } = data;
    if (warehouse_id == null || temperature == null || humidity == null) return;
    db.query(
      'INSERT INTO measurements (warehouse_id, temperature, humidity, measured_at, source) VALUES ($1, $2, $3, $4::timestamptz, $5)',
      [warehouse_id, temperature, humidity, timestamp || new Date().toISOString(), 'mqtt']
    ).catch((err) => console.error('MQTT insert error:', err));
  } catch (err) {
    console.error('MQTT message parse error:', err);
  }
}

function start() {
  client = mqtt.connect(config.mqtt.url);
  client.on('connect', () => {
    client.subscribe(config.mqtt.topicMeasurements, (err) => {
      if (err) console.error('MQTT subscribe error:', err);
      else console.log('MQTT subscribed to', config.mqtt.topicMeasurements);
    });
  });
  client.on('message', onMessage);
  client.on('error', (err) => console.error('MQTT error:', err));
}

function stop() {
  if (client) client.end();
}

module.exports = { start, stop };
