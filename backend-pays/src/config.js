/**
 * Configuration backend pays – FutureKawa (Brésil en démo).
 * Seuils qualité : sujet MSPR (Brésil 29°C / 55% ±3°C / ±2%).
 */
require('dotenv').config();

const COUNTRY_CODE = process.env.COUNTRY_CODE || 'BR';

const THRESHOLDS = {
  BR: { tempTarget: 29, tempTolerance: 3, humidityTarget: 55, humidityTolerance: 2 },
  EC: { tempTarget: 31, tempTolerance: 3, humidityTarget: 60, humidityTolerance: 2 },
  CO: { tempTarget: 26, tempTolerance: 3, humidityTarget: 80, humidityTolerance: 2 },
};

module.exports = {
  port: parseInt(process.env.PORT, 10) || 3000,
  countryCode: COUNTRY_CODE,
  thresholds: THRESHOLDS[COUNTRY_CODE] || THRESHOLDS.BR,
  pg: {
    host: process.env.PG_HOST || 'localhost',
    port: parseInt(process.env.PG_PORT, 10) || 5432,
    database: process.env.PG_DATABASE || 'futurekawa_br',
    user: process.env.PG_USER || 'futurekawa',
    password: process.env.PG_PASSWORD || '',
  },
  mqtt: {
    url: process.env.MQTT_BROKER_URL || 'mqtt://localhost:1883',
    topicMeasurements: process.env.MQTT_TOPIC_MEASUREMENTS || `futurekawa/${COUNTRY_CODE}/warehouse/+/sensors/temperature_humidity`,
  },
  email: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10) || 587,
    secure: process.env.SMTP_SECURE === 'true',
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
    alertTo: process.env.ALERT_EMAIL_TO || '',
  },
  cron: {
    alertSchedule: process.env.CRON_ALERT_SCHEDULE || '*/5 * * * *',
  },
};
