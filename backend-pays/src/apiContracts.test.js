const test = require('node:test');
const assert = require('node:assert/strict');

const {
  normalizeMeasurementPayload,
  buildMeasurementsSelectQuery,
  normalizeLotPayload,
  getThresholdBounds,
  isMeasurementOutOfRange,
} = require('./apiContracts');

test('POST /api/measurements rejects incomplete payloads', () => {
  const result = normalizeMeasurementPayload({ warehouse_id: 'BR-WH-01', temperature: 29 });

  assert.equal(result.ok, false);
  assert.equal(result.status, 400);
  assert.match(result.error, /warehouse_id, temperature, humidity required/);
});

test('POST /api/measurements normalizes the MQTT-compatible REST payload', () => {
  const result = normalizeMeasurementPayload(
    { warehouse_id: 'BR-WH-01', temperature: '29.5', humidity: '55.2' },
    'rest',
    () => '2026-06-08T12:00:00.000Z'
  );

  assert.equal(result.ok, true);
  assert.deepEqual(result.values, [
    'BR-WH-01',
    29.5,
    55.2,
    '2026-06-08T12:00:00.000Z',
    'rest',
  ]);
});

test('GET /api/measurements builds a filtered chronological query', () => {
  const query = buildMeasurementsSelectQuery({
    warehouse_id: 'BR-WH-01',
    from: '2026-06-01T00:00:00Z',
    to: '2026-06-08T00:00:00Z',
  });

  assert.deepEqual(query.params, [
    'BR-WH-01',
    '2026-06-01T00:00:00Z',
    '2026-06-08T00:00:00Z',
  ]);
  assert.match(query.text, /warehouse_id = \$1/);
  assert.match(query.text, /measured_at >= \$2::timestamptz/);
  assert.match(query.text, /measured_at <= \$3::timestamptz/);
  assert.match(query.text, /ORDER BY measured_at ASC$/);
});

test('POST /api/lots applies defaults used by the route', () => {
  const values = normalizeLotPayload(
    { warehouse_id: 'BR-WH-01', weight_kg: 0 },
    () => '11111111-1111-4111-8111-111111111111',
    () => '2026-06-08T09:30:00.000Z'
  );

  assert.deepEqual(values, [
    '11111111-1111-4111-8111-111111111111',
    'BR-WH-01',
    '2026-06-08',
    'conforme',
    null,
    0,
  ]);
});

test('alert thresholds match the Brazil storage rules', () => {
  const thresholds = {
    tempTarget: 29,
    tempTolerance: 3,
    humidityTarget: 55,
    humidityTolerance: 2,
  };

  assert.deepEqual(getThresholdBounds(thresholds), {
    tempMin: 26,
    tempMax: 32,
    humidityMin: 53,
    humidityMax: 57,
  });
  assert.equal(isMeasurementOutOfRange({ temperature: 29, humidity: 55 }, thresholds), false);
  assert.equal(isMeasurementOutOfRange({ temperature: 33, humidity: 55 }, thresholds), true);
  assert.equal(isMeasurementOutOfRange({ temperature: 29, humidity: 58 }, thresholds), true);
});
