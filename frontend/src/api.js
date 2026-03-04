const API_BASE = import.meta.env.VITE_API_URL || '';

async function request(path) {
  const res = await fetch(`${API_BASE}${path}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error || res.statusText);
  return data;
}

export async function getCountries() {
  return request('/api/countries');
}

export async function getLots(countryId) {
  return request(`/api/countries/${countryId}/lots`);
}

export async function getLot(countryId, lotId) {
  return request(`/api/countries/${countryId}/lots/${lotId}`);
}

export async function getLotMeasurements(countryId, lotId) {
  return request(`/api/countries/${countryId}/lots/${lotId}/measurements`);
}

export async function getAlerts(countryId) {
  return request(`/api/countries/${countryId}/alerts`);
}
