/**
 * Routes API – mesures température/humidité (ingestion REST + consultation).
 * Même format que les messages MQTT pour faciliter la simulation.
 */
const express = require('express');
const router = express.Router();
const db = require('../db');
const {
  normalizeMeasurementPayload,
  buildMeasurementsSelectQuery,
} = require('../apiContracts');

router.post('/', async (req, res) => {
  const payload = normalizeMeasurementPayload(req.body, 'rest');
  if (!payload.ok) {
    return res.status(payload.status).json({ error: payload.error });
  }
  try {
    await db.query(
      'INSERT INTO measurements (warehouse_id, temperature, humidity, measured_at, source) VALUES ($1, $2, $3, $4::timestamptz, $5)',
      payload.values
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const { text, params } = buildMeasurementsSelectQuery(req.query);
    const r = await db.query(text, params);
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
