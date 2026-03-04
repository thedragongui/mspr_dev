/**
 * Backend central siège – agrège les backends pays et sert le frontend (static).
 */
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const config = require('./config');
const { fetchCountry, getUrl } = require('./proxy');

const app = express();
app.use(cors());
app.use(express.json());

const COUNTRIES = [
  { id: 'BR', name: 'Brésil' },
  { id: 'EC', name: 'Équateur' },
  { id: 'CO', name: 'Colombie' },
].filter((c) => config.countryUrls[c.id]);

app.get('/api/health', (req, res) => res.json({ status: 'ok', service: 'central' }));

app.get('/api/countries', (req, res) => res.json(COUNTRIES));

app.get('/api/countries/:countryId/lots', async (req, res) => {
  try {
    const base = getUrl(req.params.countryId);
    const data = await fetchCountry(base, '/api/lots');
    res.json(data);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

app.get('/api/countries/:countryId/lots/:lotId', async (req, res) => {
  try {
    const base = getUrl(req.params.countryId);
    const data = await fetchCountry(base, `/api/lots/${req.params.lotId}`);
    res.json(data);
  } catch (err) {
    res.status(err.message.includes('Not found') ? 404 : 502).json({ error: err.message });
  }
});

app.get('/api/countries/:countryId/lots/:lotId/measurements', async (req, res) => {
  try {
    const base = getUrl(req.params.countryId);
    const data = await fetchCountry(base, `/api/lots/${req.params.lotId}/measurements`);
    res.json(data);
  } catch (err) {
    res.status(err.message.includes('Not found') ? 404 : 502).json({ error: err.message });
  }
});

app.get('/api/countries/:countryId/alerts', async (req, res) => {
  try {
    const base = getUrl(req.params.countryId);
    const data = await fetchCountry(base, '/api/alerts');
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
