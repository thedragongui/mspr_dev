/**
 * Contrats testables des routes API pays.
 * Ce module ne depend ni d'Express ni de PostgreSQL pour rester executable en CI.
 */

function requireFields(body, fields) {
  return fields.filter((field) => body[field] == null);
}

function normalizeMeasurementPayload(body, source = 'rest', now = () => new Date().toISOString()) {
  const missing = requireFields(body, ['warehouse_id', 'temperature', 'humidity']);
  if (missing.length > 0) {
    return {
      ok: false,
      status: 400,
      error: 'warehouse_id, temperature, humidity required',
    };
  }

  const temperature = Number(body.temperature);
  const humidity = Number(body.humidity);
  if (!Number.isFinite(temperature) || !Number.isFinite(humidity)) {
    return {
      ok: false,
      status: 400,
      error: 'temperature and humidity must be numeric',
    };
  }

  return {
    ok: true,
    values: [
      body.warehouse_id,
      temperature,
      humidity,
      body.timestamp || now(),
      source,
    ],
  };
}

function buildMeasurementsSelectQuery(filters = {}) {
  let text = 'SELECT warehouse_id, temperature, humidity, measured_at, source FROM measurements WHERE 1=1';
  const params = [];
  let i = 1;

  if (filters.warehouse_id) {
    text += ` AND warehouse_id = $${i++}`;
    params.push(filters.warehouse_id);
  }
  if (filters.from) {
    text += ` AND measured_at >= $${i++}::timestamptz`;
    params.push(filters.from);
  }
  if (filters.to) {
    text += ` AND measured_at <= $${i++}::timestamptz`;
    params.push(filters.to);
  }

  text += ' ORDER BY measured_at ASC';
  return { text, params };
}

function normalizeLotPayload(body, createId, now = () => new Date().toISOString()) {
  return [
    body.id || createId(),
    body.warehouse_id,
    body.storage_date || now().slice(0, 10),
    body.status || 'conforme',
    body.variety || null,
    body.weight_kg ?? null,
  ];
}

function getThresholdBounds(thresholds) {
  return {
    tempMin: thresholds.tempTarget - thresholds.tempTolerance,
    tempMax: thresholds.tempTarget + thresholds.tempTolerance,
    humidityMin: thresholds.humidityTarget - thresholds.humidityTolerance,
    humidityMax: thresholds.humidityTarget + thresholds.humidityTolerance,
  };
}

function isMeasurementOutOfRange(measurement, thresholds) {
  const bounds = getThresholdBounds(thresholds);
  const temperature = Number(measurement.temperature);
  const humidity = Number(measurement.humidity);

  return (
    temperature < bounds.tempMin ||
    temperature > bounds.tempMax ||
    humidity < bounds.humidityMin ||
    humidity > bounds.humidityMax
  );
}

module.exports = {
  normalizeMeasurementPayload,
  buildMeasurementsSelectQuery,
  normalizeLotPayload,
  getThresholdBounds,
  isMeasurementOutOfRange,
};
