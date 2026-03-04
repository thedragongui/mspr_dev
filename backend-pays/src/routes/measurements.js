/**
 * Routes API – mesures température/humidité (ingestion REST + consultation).
 * Même format que les messages MQTT pour faciliter la simulation.
 */
const express = require('express');
const router = express.Router();
const db = require('../db');

router.post('/', async (req, res) => {
  const { warehouse_id, temperature, humidity, timestamp } = req.body;
  if (warehouse_id == null || temperature == null || humidity == null) {
    return res.status(400).json({ error: 'warehouse_id, temperature, humidity required' });
  }
  try {
    await db.query(
      'INSERT INTO measurements (warehouse_id, temperature, humidity, measured_at, source) VALUES ($1, $2, $3, $4::timestamptz, $5)',
      [warehouse_id, temperature, humidity, timestamp || new Date().toISOString(), 'rest']
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/', async (req, res) => {
  const { warehouse_id, from, to } = req.query;
  try {
    let text = 'SELECT warehouse_id, temperature, humidity, measured_at, source FROM measurements WHERE 1=1';
    const params = [];
    let i = 1;
    if (warehouse_id) { text += ` AND warehouse_id = $${i++}`; params.push(warehouse_id); }
    if (from) { text += ` AND measured_at >= $${i++}::timestamptz`; params.push(from); }
    if (to) { text += ` AND measured_at <= $${i++}::timestamptz`; params.push(to); }
    text += ' ORDER BY measured_at ASC';
    const r = await db.query(text, params);
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
