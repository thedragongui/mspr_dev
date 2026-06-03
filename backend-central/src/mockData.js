/**
 * Données mockées pour les pays sans backend actif.
 * Remplacées automatiquement par les données réelles dès qu'un backend est configuré.
 */

function daysAgo(n) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
}

function hoursAgo(h) {
  return new Date(Date.now() - h * 3600 * 1000).toISOString();
}

function makeMeasurements(warehouseId, tempTarget, humTarget, days = 30) {
  const points = [];
  for (let d = days; d >= 0; d--) {
    for (const h of [8, 12, 18]) {
      const date = new Date();
      date.setDate(date.getDate() - d);
      date.setHours(h, 0, 0, 0);
      points.push({
        warehouse_id: warehouseId,
        temperature: Math.round((tempTarget + (Math.random() * 4 - 2)) * 10) / 10,
        humidity: Math.round((humTarget + (Math.random() * 4 - 2)) * 10) / 10,
        measured_at: date.toISOString(),
      });
    }
  }
  return points;
}

const MOCK = {
  EC: {
    lots: [
      { id: 'mock-ec-001', warehouse_id: 'EC-WH-01', storage_date: daysAgo(380), status: 'périmé',  variety: 'Typica',          weight_kg: 3200, created_at: hoursAgo(9120) },
      { id: 'mock-ec-002', warehouse_id: 'EC-WH-01', storage_date: daysAgo(210), status: 'alerte',  variety: 'Bourbon Washed',  weight_kg: 4100, created_at: hoursAgo(5040) },
      { id: 'mock-ec-003', warehouse_id: 'EC-WH-02', storage_date: daysAgo(90),  status: 'conforme', variety: 'Caturra',        weight_kg: 2800, created_at: hoursAgo(2160) },
      { id: 'mock-ec-004', warehouse_id: 'EC-WH-02', storage_date: daysAgo(45),  status: 'conforme', variety: 'Typica',         weight_kg: 3600, created_at: hoursAgo(1080) },
    ],
    alerts: {
      country: 'EC',
      conditions_out_of_range: [
        { warehouse_id: 'EC-WH-01', temperature: 35.2, humidity: 72.1, measured_at: hoursAgo(1) },
      ],
      lots_over_one_year: [
        { id: 'mock-ec-001', warehouse_id: 'EC-WH-01', storage_date: daysAgo(380), status: 'périmé' },
      ],
    },
    measurements: [
      ...makeMeasurements('EC-WH-01', 31, 60),
      ...makeMeasurements('EC-WH-02', 31, 60),
    ],
  },

  CO: {
    lots: [
      { id: 'mock-co-001', warehouse_id: 'CO-WH-01', storage_date: daysAgo(400), status: 'périmé',  variety: 'Colombia Supremo', weight_kg: 2400, created_at: hoursAgo(9600) },
      { id: 'mock-co-002', warehouse_id: 'CO-WH-01', storage_date: daysAgo(180), status: 'conforme', variety: 'Castillo',        weight_kg: 5000, created_at: hoursAgo(4320) },
      { id: 'mock-co-003', warehouse_id: 'CO-WH-02', storage_date: daysAgo(120), status: 'alerte',  variety: 'Gesha',            weight_kg: 3800, created_at: hoursAgo(2880) },
      { id: 'mock-co-004', warehouse_id: 'CO-WH-02', storage_date: daysAgo(60),  status: 'conforme', variety: 'Castillo',        weight_kg: 4200, created_at: hoursAgo(1440) },
      { id: 'mock-co-005', warehouse_id: 'CO-WH-02', storage_date: daysAgo(15),  status: 'conforme', variety: 'Colombia Supremo', weight_kg: 2900, created_at: hoursAgo(360) },
    ],
    alerts: {
      country: 'CO',
      conditions_out_of_range: [
        { warehouse_id: 'CO-WH-02', temperature: 29.8, humidity: 88.5, measured_at: hoursAgo(2) },
      ],
      lots_over_one_year: [
        { id: 'mock-co-001', warehouse_id: 'CO-WH-01', storage_date: daysAgo(400), status: 'périmé' },
      ],
    },
    measurements: [
      ...makeMeasurements('CO-WH-01', 26, 80),
      ...makeMeasurements('CO-WH-02', 26, 80),
    ],
  },
};

/**
 * Retourne les lots mockés triés FIFO (storage_date ASC).
 */
function getMockLots(countryId) {
  const entry = MOCK[countryId];
  return (entry ? entry.lots : []).slice().sort(
    (a, b) => new Date(a.storage_date) - new Date(b.storage_date)
  );
}

function getMockLot(countryId, lotId) {
  const entry = MOCK[countryId];
  if (!entry) return null;
  return entry.lots.find((l) => l.id === lotId) || null;
}

function getMockMeasurements(countryId, lotId) {
  const lot = getMockLot(countryId, lotId);
  if (!lot) return [];
  const entry = MOCK[countryId];
  return (entry ? entry.measurements : []).filter(
    (m) => m.warehouse_id === lot.warehouse_id &&
           new Date(m.measured_at) >= new Date(lot.storage_date)
  );
}

function getMockAlerts(countryId) {
  const entry = MOCK[countryId];
  return entry ? entry.alerts : { country: countryId, conditions_out_of_range: [], lots_over_one_year: [] };
}

module.exports = { getMockLots, getMockLot, getMockMeasurements, getMockAlerts };
