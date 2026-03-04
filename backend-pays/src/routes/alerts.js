/**
 * Routes API – alertes (pour agrégation par le backend central).
 * Retourne les situations à risque : conditions hors plage, lots > 365 jours.
 */
const express = require('express');
const router = express.Router();
const db = require('../db');
const config = require('../config');

router.get('/', async (req, res) => {
  try {
    const { tempTarget, tempTolerance, humidityTarget, humidityTolerance } = config.thresholds;
    const tempMin = tempTarget - tempTolerance;
    const tempMax = tempTarget + tempTolerance;
    const humidityMin = humidityTarget - humidityTolerance;
    const humidityMax = humidityTarget + humidityTolerance;

    const [conditionsRes, lotsRes] = await Promise.all([
      db.query(
        `SELECT m.warehouse_id, m.temperature, m.humidity, m.measured_at,
                $1::numeric as temp_min, $2::numeric as temp_max, $3::numeric as humidity_min, $4::numeric as humidity_max
         FROM measurements m
         WHERE m.measured_at = (SELECT MAX(measured_at) FROM measurements m2 WHERE m2.warehouse_id = m.warehouse_id)
           AND (m.temperature NOT BETWEEN $1 AND $2 OR m.humidity NOT BETWEEN $3 AND $4)`,
        [tempMin, tempMax, humidityMin, humidityMax]
      ),
      db.query(
        `SELECT id, warehouse_id, storage_date, status
         FROM lots
         WHERE storage_date < NOW() - INTERVAL '365 days' AND status != 'expédié'`
      ),
    ]);

    res.json({
      country: config.countryCode,
      conditions_out_of_range: conditionsRes.rows,
      lots_over_one_year: lotsRes.rows,
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
