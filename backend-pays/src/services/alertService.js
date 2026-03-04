/**
 * Service d'alertes – FutureKawa.
 * Déclenché par cron : vérification conditions (temp/humidité) et lots > 365 jours, envoi email.
 */
const cron = require('node-cron');
const nodemailer = require('nodemailer');
const config = require('../config');
const db = require('../db');

let transporter = null;
if (config.email.host && config.email.alertTo) {
  transporter = nodemailer.createTransport({
    host: config.email.host,
    port: config.email.port,
    secure: config.email.secure,
    auth: config.email.user ? { user: config.email.user, pass: config.email.pass } : undefined,
  });
}

async function checkConditionsAlerts() {
  const { tempTarget, tempTolerance, humidityTarget, humidityTolerance } = config.thresholds;
  const tempMin = tempTarget - tempTolerance;
  const tempMax = tempTarget + tempTolerance;
  const humidityMin = humidityTarget - humidityTolerance;
  const humidityMax = humidityTarget + humidityTolerance;

  // Dernières mesures par entrepôt hors plage (à adapter selon schéma DB)
  const res = await db.query(
    `SELECT warehouse_id, temperature, humidity, measured_at
     FROM measurements m
     WHERE measured_at = (SELECT MAX(measured_at) FROM measurements m2 WHERE m2.warehouse_id = m.warehouse_id)
       AND (temperature NOT BETWEEN $1 AND $2 OR humidity NOT BETWEEN $3 AND $4)`,
    [tempMin, tempMax, humidityMin, humidityMax]
  );
  if (res.rows.length > 0 && transporter) {
    await sendAlertEmail('Conditions hors plage', JSON.stringify(res.rows, null, 2));
  }
}

async function checkExpiredLots() {
  const res = await db.query(
    `SELECT id, warehouse_id, storage_date
     FROM lots
     WHERE storage_date < NOW() - INTERVAL '365 days'
       AND status != 'expédié'`
  );
  if (res.rows.length > 0 && transporter) {
    await sendAlertEmail('Lots dépassant 1 an de stockage (FIFO)', JSON.stringify(res.rows, null, 2));
  }
}

async function sendAlertEmail(subject, body) {
  if (!transporter || !config.email.alertTo) return;
  await transporter.sendMail({
    from: config.email.user || 'alerts@futurekawa.local',
    to: config.email.alertTo,
    subject: `[FutureKawa Alert] ${subject}`,
    text: body,
  });
}

function startCron() {
  cron.schedule(config.cron.alertSchedule, async () => {
    try {
      await checkConditionsAlerts();
      await checkExpiredLots();
    } catch (err) {
      console.error('Alert cron error:', err);
    }
  });
  console.log('Alert cron started:', config.cron.alertSchedule);
}

module.exports = { startCron, checkConditionsAlerts, checkExpiredLots };
