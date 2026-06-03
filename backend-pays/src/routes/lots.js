/**
 * Routes API – lots (CRUD, liste FIFO).
 */
const crypto = require('crypto');
const express = require('express');
const router = express.Router();
const db = require('../db');

router.get('/', async (req, res) => {
  try {
    const r = await db.query(
      'SELECT id, warehouse_id, storage_date, status, variety, weight_kg, created_at FROM lots ORDER BY storage_date ASC'
    );
    res.json(r.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', async (req, res) => {
  const { id, warehouse_id, storage_date, status, variety, weight_kg } = req.body;
  try {
    await db.query(
      'INSERT INTO lots (id, warehouse_id, storage_date, status, variety, weight_kg) VALUES ($1, $2, $3::date, $4, $5, $6)',
      [
        id || crypto.randomUUID(),
        warehouse_id,
        storage_date || new Date().toISOString().slice(0, 10),
        status || 'conforme',
        variety || null,
        weight_kg || null,
      ]
    );
    res.status(201).json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const r = await db.query(
      'SELECT id, warehouse_id, storage_date, status, variety, weight_kg, created_at FROM lots WHERE id = $1',
      [req.params.id]
    );
    if (r.rows.length === 0) return res.status(404).json({ error: 'Not found' });
    res.json(r.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.get('/:id/measurements', async (req, res) => {
  try {
    const lotRes = await db.query('SELECT warehouse_id, storage_date FROM lots WHERE id = $1', [req.params.id]);
    if (lotRes.rows.length === 0) return res.status(404).json({ error: 'Lot not found' });
    const { warehouse_id, storage_date } = lotRes.rows[0];
    const m = await db.query(
      'SELECT temperature, humidity, measured_at FROM measurements WHERE warehouse_id = $1 AND measured_at >= $2::date ORDER BY measured_at ASC',
      [warehouse_id, storage_date]
    );
    res.json(m.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
