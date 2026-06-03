import { useEffect, useState } from 'react';
import { Link } from 'react-router';
import { AlertTriangle, CheckCircle, MapPin, Package, TrendingUp, XCircle } from 'lucide-react';
import { getCountries, getLots, getAlerts } from '../api';
import { COUNTRY_THRESHOLDS } from '../types';
import type { Alerts, Country, Lot } from '../types';

interface CountryData {
  country: Country;
  lots: Lot[];
  alerts: Alerts | null;
}

export default function Dashboard() {
  const [data, setData] = useState<CountryData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getCountries()
      .then((countries) =>
        Promise.all(
          countries.map(async (country) => ({
            country,
            lots: await getLots(country.id).catch(() => [] as Lot[]),
            alerts: await getAlerts(country.id).catch(() => null),
          }))
        )
      )
      .then(setData)
      .catch((e: Error) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">
        Chargement…
      </div>
    );
  if (error)
    return (
      <div className="text-red-700 bg-red-50 border border-red-200 p-4 rounded-xl">
        Erreur : {error}
      </div>
    );

  const allLots = data.flatMap((d) => d.lots);
  const totalLots = allLots.length;
  const conformes = allLots.filter((l) => l.status === 'conforme').length;
  const alertes = allLots.filter((l) => l.status === 'alerte').length;
  const perimes = allLots.filter((l) => l.status === 'périmé').length;
  const totalWeight = allLots.reduce((sum, l) => sum + (l.weight_kg ?? 0), 0);

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Vue d&apos;ensemble</h1>
        <p className="text-gray-500 mt-1">Supervision globale des stocks de café vert</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiCard
          label="Total de lots"
          value={totalLots}
          icon={<Package size={22} className="text-blue-500" />}
          iconBg="bg-blue-50"
        />
        <KpiCard
          label="Lots conformes"
          value={conformes}
          icon={<CheckCircle size={22} className="text-green-500" />}
          iconBg="bg-green-50"
        />
        <KpiCard
          label="Lots en alerte"
          value={alertes}
          icon={<AlertTriangle size={22} className="text-orange-500" />}
          iconBg="bg-orange-50"
        />
        <KpiCard
          label="Lots périmés"
          value={perimes}
          icon={<XCircle size={22} className="text-red-500" />}
          iconBg="bg-red-50"
        />
      </div>

      {/* Stock total */}
      {totalWeight > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm mb-6 flex items-center gap-4">
          <div className="w-12 h-12 rounded-xl bg-orange-50 flex items-center justify-center shrink-0">
            <TrendingUp size={22} className="text-orange-500" />
          </div>
          <div>
            <p className="text-sm font-semibold text-gray-700">Stock total</p>
            <p className="text-3xl font-bold text-gray-900">
              {totalWeight.toLocaleString('fr-FR')} kg
            </p>
            <p className="text-sm text-gray-400">Café vert non torréfié</p>
          </div>
        </div>
      )}

      {/* Country cards */}
      <h2 className="text-lg font-semibold text-gray-900 mb-4">Exploitations par pays</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {data.map(({ country, lots, alerts }) => {
          const threshold = COUNTRY_THRESHOLDS[country.id];
          const conf = lots.filter((l) => l.status === 'conforme').length;
          const alt = lots.filter((l) => l.status === 'alerte').length;
          const per = lots.filter((l) => l.status === 'périmé').length;
          const warehouses = [...new Set(lots.map((l) => l.warehouse_id))].length;
          const poids = lots.reduce((sum, l) => sum + (l.weight_kg ?? 0), 0);
          const alertCount =
            (alerts?.conditions_out_of_range?.length ?? 0) +
            (alerts?.lots_over_one_year?.length ?? 0);

          return (
            <Link
              key={country.id}
              to={`/country/${country.id}`}
              className="block rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >
              {/* Orange header */}
              <div className="bg-gradient-to-br from-orange-700 to-orange-400 px-5 pt-5 pb-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <span className="text-4xl leading-none">{threshold?.flag ?? '🌍'}</span>
                    <div>
                      <h3 className="text-white font-bold text-xl leading-tight">
                        {country.name}
                      </h3>
                      <p className="text-orange-200 text-sm">
                        {warehouses > 0 ? `${warehouses} entrepôt${warehouses > 1 ? 's' : ''}` : '—'}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    {alertCount > 0 && (
                      <span className="bg-red-500 text-white text-xs font-bold rounded-full w-5 h-5 flex items-center justify-center">
                        {alertCount}
                      </span>
                    )}
                    <MapPin size={18} className="text-orange-200" />
                  </div>
                </div>
              </div>

              {/* White body */}
              <div className="bg-white px-5 py-4">
                <div className="grid grid-cols-2 gap-4 mb-3">
                  <div>
                    <p className="text-xs text-gray-500">Lots stockés</p>
                    <p className="text-2xl font-bold text-gray-900">{lots.length}</p>
                  </div>
                  {poids > 0 && (
                    <div>
                      <p className="text-xs text-gray-500">Poids total</p>
                      <p className="text-2xl font-bold text-gray-900">
                        {poids >= 1000
                          ? `${(poids / 1000).toFixed(1)}t`
                          : `${poids} kg`}
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  <StatusPill count={conf} label="Conformes" color="green" />
                  <StatusPill count={alt} label="Alertes" color="orange" />
                  <StatusPill count={per} label="Périmés" color="red" />
                </div>

                {threshold && (
                  <div className="border-t border-gray-100 pt-3">
                    <p className="text-xs text-gray-400 mb-1.5">Conditions idéales</p>
                    <div className="flex gap-4 text-xs text-gray-600">
                      <span>
                        🌡️ {threshold.temp}°C (±{threshold.tempTol}°C)
                      </span>
                      <span>
                        💧 {threshold.humidity}% (±{threshold.humidityTol}%)
                      </span>
                    </div>
                  </div>
                )}
              </div>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

function KpiCard({
  label,
  value,
  icon,
  iconBg,
}: {
  label: string;
  value: number;
  icon: React.ReactNode;
  iconBg: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center justify-between">
      <div>
        <p className="text-sm text-gray-500">{label}</p>
        <p className="text-3xl font-bold text-gray-900 mt-1">{value}</p>
      </div>
      <div className={`w-12 h-12 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
        {icon}
      </div>
    </div>
  );
}

function StatusPill({
  count,
  label,
  color,
}: {
  count: number;
  label: string;
  color: 'green' | 'orange' | 'red';
}) {
  const styles = {
    green: 'bg-green-50 text-green-700',
    orange: 'bg-orange-50 text-orange-700',
    red: 'bg-red-50 text-red-700',
  };
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${styles[color]}`}>
      {count} {label}
    </span>
  );
}
