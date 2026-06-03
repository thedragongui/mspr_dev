import type { Country, Lot, Measurement, Alerts } from './types';

const API_BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(path: string): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error((data as { error?: string }).error ?? res.statusText);
  return data as T;
}

export const getCountries = () => request<Country[]>('/api/countries');
export const getLots = (countryId: string) => request<Lot[]>(`/api/countries/${countryId}/lots`);
export const getLot = (countryId: string, lotId: string) => request<Lot>(`/api/countries/${countryId}/lots/${lotId}`);
export const getLotMeasurements = (countryId: string, lotId: string) => request<Measurement[]>(`/api/countries/${countryId}/lots/${lotId}/measurements`);
export const getAlerts = (countryId: string) => request<Alerts>(`/api/countries/${countryId}/alerts`);
