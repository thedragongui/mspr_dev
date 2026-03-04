/**
 * Point d'entrée – Backend Pays FutureKawa (Brésil).
 * API REST + abonnement MQTT + cron alertes (email).
 */
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const config = require('./config');
const alertService = require('./services/alertService');
const mqttSubscriber = require('./services/mqttSubscriber');
const lotsRouter = require('./routes/lots');
const measurementsRouter = require('./routes/measurements');
const alertsRouter = require('./routes/alerts');

const app = express();
app.use(cors());
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', country: config.countryCode }));

app.use('/api/lots', lotsRouter);
app.use('/api/measurements', measurementsRouter);
app.use('/api/alerts', alertsRouter);

app.listen(config.port, () => {
  console.log(`FutureKawa backend pays (${config.countryCode}) listening on port ${config.port}`);
});

mqttSubscriber.start();
alertService.startCron();
