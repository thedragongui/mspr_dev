export interface Country {
  id: string;
  name: string;
}

export interface Lot {
  id: string;
  warehouse_id: string;
  storage_date: string;
  status: 'conforme' | 'alerte' | 'périmé' | 'expédié';
  created_at: string;
  variety?: string;
  weight_kg?: number;
}

export interface Measurement {
  temperature: number;
  humidity: number;
  measured_at: string;
}

export interface AlertCondition {
  warehouse_id: string;
  temperature: number;
  humidity: number;
  measured_at: string;
}

export interface AlertLot {
  id: string;
  warehouse_id: string;
  storage_date: string;
  status: string;
}

export interface Alerts {
  country: string;
  conditions_out_of_range: AlertCondition[];
  lots_over_one_year: AlertLot[];
}

export interface CountryThreshold {
  temp: number;
  tempTol: number;
  humidity: number;
  humidityTol: number;
  flag: string;
  name: string;
}

export const COUNTRY_THRESHOLDS: Record<string, CountryThreshold> = {
  BR: { temp: 29, tempTol: 3, humidity: 55, humidityTol: 2, flag: '🇧🇷', name: 'Brésil' },
  EC: { temp: 31, tempTol: 3, humidity: 60, humidityTol: 2, flag: '🇪🇨', name: 'Équateur' },
  CO: { temp: 26, tempTol: 3, humidity: 80, humidityTol: 2, flag: '🇨🇴', name: 'Colombie' },
};
