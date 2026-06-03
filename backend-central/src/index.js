/**
 * Backend central siège – agrège les backends pays et sert le frontend (static).
 * Les pays sans backend configuré répondent avec des données mockées.
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config');
const { fetchCountry, getUrl } = require('./proxy');
const { getMockLots, getMockLot, getMockMeasurements, getMockAlerts } = require('./mockData');

const app = express();
app.use(cors());
app.use(express.json());

const ALL_COUNTRIES = [
  { id: 'BR', name: 'Brésil' },
  { id: 'EC', name: 'Équateur' },
  { id: 'CO', name: 'Colombie' },
];

const hasBackend = (countryId) => Boolean(config.countryUrls[countryId]);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'central' }));

app.get('/api/countries', (req, res) => res.json(ALL_COUNTRIES));

app.get('/api/countries/:countryId/lots', async (req, res) => {
  const { countryId } = req.params;
  if (!hasBackend(countryId)) return res.json(getMockLots(countryId));
  try {
    const data = await fetchCountry(getUrl(countryId), '/api/lots');
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

app.get('/api/countries/:countryId/lots/:lotId', async (req, res) => {
  const { countryId, lotId } = req.params;
  if (!hasBackend(countryId)) {
    const lot = getMockLot(countryId, lotId);
    return lot ? res.json(lot) : res.status(404).json({ error: 'Not found' });
  }
  try {
    const data = await fetchCountry(getUrl(countryId), `/api/lots/${lotId}`);
    res.json(data);
  } catch (err) {
    res.status(err.message.includes('Not found') ? 404 : 502).json({ error: err.message });
  }
});

app.get('/api/countries/:countryId/lots/:lotId/measurements', async (req, res) => {
  const { countryId, lotId } = req.params;
  if (!hasBackend(countryId)) return res.json(getMockMeasurements(countryId, lotId));
  try {
    const data = await fetchCountry(getUrl(countryId), `/api/lots/${lotId}/measurements`);
    res.json(data);
  } catch (err) {
    res.status(err.message.includes('Not found') ? 404 : 502).json({ error: err.message });
  }
});

app.get('/api/countries/:countryId/alerts', async (req, res) => {
  const { countryId } = req.params;
  if (!hasBackend(countryId)) return res.json(getMockAlerts(countryId));
  try {
    const data = await fetchCountry(getUrl(countryId), '/api/alerts');
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

// Frontend static (quand on sert depuis le même serveur en prod/docker)
const publicDir = path.join(__dirname, '..', 'public');
const fs = require('fs');
if (fs.existsSync(publicDir)) {
  app.use(express.static(publicDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(publicDir, 'index.html'));
  });
}

app.listen(config.port, () => {
  console.log(`FutureKawa backend central listening on port ${config.port}`);
});
