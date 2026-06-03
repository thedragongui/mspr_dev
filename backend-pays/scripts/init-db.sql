-- Schéma initial – Backend Pays FutureKawa (Brésil)
-- À exécuter au premier démarrage (ex. volume init ou script d'init du conteneur PostgreSQL)

CREATE TABLE IF NOT EXISTS warehouses (
  id VARCHAR(50) PRIMARY KEY,
  country_code VARCHAR(5) NOT NULL DEFAULT 'BR',
  name VARCHAR(255)
);

CREATE TABLE IF NOT EXISTS lots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  warehouse_id VARCHAR(50) NOT NULL REFERENCES warehouses(id),
  storage_date DATE NOT NULL,
  status VARCHAR(20) NOT NULL DEFAULT 'conforme' CHECK (status IN ('conforme', 'alerte', 'périmé', 'expédié')),
  variety VARCHAR(100),
  weight_kg INTEGER,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS measurements (
  id SERIAL PRIMARY KEY,
  warehouse_id VARCHAR(50) NOT NULL,
  temperature DECIMAL(5,2) NOT NULL,
  humidity DECIMAL(5,2) NOT NULL,
  measured_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  source VARCHAR(20) DEFAULT 'mqtt' CHECK (source IN ('mqtt', 'rest'))
);

CREATE INDEX IF NOT EXISTS idx_measurements_warehouse ON measurements(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_measurements_measured_at ON measurements(measured_at);

-- Données de démo : entrepôt Brésil
INSERT INTO warehouses (id, country_code, name) VALUES ('BR-WH-01', 'BR', 'Entrepôt Brésil 01') ON CONFLICT (id) DO NOTHING;
