#!/usr/bin/env node
/**
 * Remplit le backend Brésil (port 3000) avec des lots et mesures de démo.
 * À lancer avec la stack Docker démarrée : node scripts/seed-demo.js
 */
const http = require('http');

const BASE_URL = new URL(process.env.BACKEND_URL || 'http://localhost:3000');

function post(path, body) {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify(body);
    const req = http.request(
      {
        hostname: BASE_URL.hostname,
        port: BASE_URL.port || 80,
        path: path,
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(data) },
      },
      (res) => {
        let buf = '';
        res.on('data', (c) => (buf += c));
        res.on('end', () => {
          if (res.statusCode >= 400) reject(new Error(`${path} ${res.statusCode}: ${buf}`));
          else resolve(buf ? JSON.parse(buf) : {});
        });
      }
    );
    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

function dateDaysAgo(days) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  return d.toISOString().slice(0, 10);
}

function dateDaysAgoISO(days, hour = 12) {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 0, 0, 0);
  return d.toISOString();
}

async function main() {
  console.log('Seed démo FutureKawa →', BASE_URL.href);

  const lots = [
    { warehouse_id: 'BR-WH-01', storage_date: dateDaysAgo(380), status: 'périmé',  variety: 'Arabica Bourbon', weight_kg: 2800 },
    { warehouse_id: 'BR-WH-01', storage_date: dateDaysAgo(270), status: 'alerte',  variety: 'Arabica Bourbon', weight_kg: 4200 },
    { warehouse_id: 'BR-WH-01', storage_date: dateDaysAgo(120), status: 'conforme', variety: 'Arabica Catuai', weight_kg: 3500 },
    { warehouse_id: 'BR-WH-01', storage_date: dateDaysAgo(45),  status: 'conforme', variety: 'Arabica Catuai', weight_kg: 5000 },
    { warehouse_id: 'BR-WH-01', storage_date: dateDaysAgo(14),  status: 'conforme', variety: 'Arabica Bourbon', weight_kg: 6000 },
  ];

  for (const lot of lots) {
    await post('/api/lots', lot);
    console.log('  Lot créé:', lot.storage_date, `(${lot.status}) – ${lot.variety} – ${lot.weight_kg} kg`);
  }

  // Mesures sur 30 jours pour BR-WH-01 (temp cible 29°C, humidité cible 55%)
  for (let day = 30; day >= 0; day--) {
    for (const hour of [8, 12, 18]) {
      const temp = 28 + Math.random() * 3;
      const humidity = 53 + Math.random() * 4;
      await post('/api/measurements', {
        warehouse_id: 'BR-WH-01',
        temperature: Math.round(temp * 10) / 10,
        humidity: Math.round(humidity * 10) / 10,
        timestamp: dateDaysAgoISO(day, hour),
      });
    }
  }
  console.log('  Mesures créées : ~93 points (30 jours × 3 relevés/jour)');
  console.log('');
  console.log('Prêt. Ouvre http://localhost:4000 → Brésil → clique sur un lot.');
}

main().catch((err) => {
  console.error('Erreur:', err.message);
  process.exit(1);
});
