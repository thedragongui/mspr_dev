/**
 * Proxy vers les backends pays – timeout et erreur gérées.
 */
const config = require('./config');

async function fetchCountry(baseUrl, path, options = {}) {
  const url = `${baseUrl.replace(/\/$/, '')}${path}`;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), options.timeout ?? 10000);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    clearTimeout(timeout);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || res.statusText);
    return data;
  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') throw new Error('Backend pays indisponible (timeout)');
    throw err;
  }
}

function getUrl(countryId) {
  const url = config.countryUrls[countryId];
  if (!url) throw new Error(`Pays non configuré: ${countryId}`);
  return url;
}

module.exports = { fetchCountry, getUrl };
