import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router';
import {
  AlertTriangle,
  ArrowLeft,
  Droplets,
  Thermometer,
  XCircle,
} from 'lucide-react';
import { differenceInDays, format } from 'date-fns';
import { fr } from 'date-fns/locale';
import {
  CartesianGrid,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { getAlerts, getLotMeasurements, getLots } from '../api';
import { COUNTRY_THRESHOLDS } from '../types';
import type { Alerts, Lot, Measurement } from '../types';

export default function CountryView() {
  const { countryId } = useParams<{ countryId: string }>();
  const threshold = COUNTRY_THRESHOLDS[countryId ?? ''];

  const [lots, setLots] = useState<Lot[]>([]);
  const [selectedLot, setSelectedLot] = useState<Lot | null>(null);
  const [measurements, setMeasurements] = useState<Measurement[]>([]);
  const [alerts, setAlerts] = useState<Alerts | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!countryId) return;
    setLoading(true);
    setLots([]);
    setSelectedLot(null);
    setMeasurements([]);
    setAlerts(null);
    Promise.all([
      getLots(countryId).catch(() => [] as Lot[]),
      getAlerts(countryId).catch(() => null),
    ]).then(([lotsData, alertsData]) => {
      setLots(lotsData);
      setAlerts(alertsData);
      if (lotsData.length > 0) setSelectedLot(lotsData[0]);
    }).finally(() => setLoading(false));
  }, [countryId]);

  useEffect(() => {
    if (!countryId || !selectedLot) {
      setMeasurements([]);
      return;
    }
    getLotMeasurements(countryId, selectedLot.id)
      .then(setMeasurements)
      .catch(() => setMeasurements([]));
  }, [countryId, selectedLot]);

  if (!threshold)
    return (
      <div className="text-red-700 bg-red-50 border border-red-200 p-4 rounded-xl">
        Pays non configuré.
      </div>
    );

  if (loading)
    return (
      <div className="flex items-center justify-center h-64 text-gray-500">Chargement…</div>
    );

  const latest = measurements.at(-1);
  const isOk = (val: number, target: number, tol: number) => Math.abs(val - target) <= tol;
  const tempOk = latest ? isOk(Number(latest.temperature), threshold.temp, threshold.tempTol) : null;
  const humOk = latest ? isOk(Number(latest.humidity), threshold.humidity, threshold.humidityTol) : null;

  const chartData = measurements.map((m) => ({
    date: format(new Date(m.measured_at), 'dd/MM', { locale: fr }),
    temperature: Number(Number(m.temperature).toFixed(1)),
    humidity: Number(Number(m.humidity).toFixed(1)),
  }));

  const allAlerts = [
    ...(alerts?.lots_over_one_year ?? []).map((l) => ({
      id: l.id,
      type: 'périmé' as const,
      msg: `Lot périmé (${differenceInDays(new Date(), new Date(l.storage_date))} jours) – Expédition urgente requise`,
    })),
    ...(alerts?.conditions_out_of_range ?? []).map((a) => ({
      id: a.warehouse_id,
      type: 'alerte' as const,
      msg: `Conditions de stockage hors normes – Vérification nécessaire`,
    })),
  ];

  const lotDisplayId = (_lot: Lot, index: number) =>
    `LOT-${countryId}-${String(index + 1).padStart(3, '0')}`;

  return (
    <div>
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-gray-500 hover:text-gray-800 mb-5 transition-colors"
      >
        <ArrowLeft size={15} />
        Retour au dashboard
      </Link>

      {/* Country banner */}
      <div className="bg-orange-600 rounded-2xl px-7 py-6 mb-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <span className="text-5xl leading-none">{threshold.flag}</span>
          <div>
            <h1 className="text-white font-bold text-3xl leading-tight">{threshold.name}</h1>
            <p className="text-orange-200 text-sm">Suivi stocks &amp; conditions</p>
          </div>
        </div>
        <div className="flex gap-8 sm:text-right">
          <div>
            <p className="text-orange-200 text-xs flex items-center gap-1">
              <Thermometer size={12} />
              Température idéale
            </p>
            <p className="text-white font-bold text-xl">
              {threshold.temp}°C (±{threshold.tempTol}°C)
            </p>
          </div>
          <div>
            <p className="text-orange-200 text-xs flex items-center gap-1">
              <Droplets size={12} />
              Humidité idéale
            </p>
            <p className="text-white font-bold text-xl">
              {threshold.humidity}% (±{threshold.humidityTol}%)
            </p>
          </div>
        </div>
      </div>

      {/* Split screen */}
      <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-6 mb-6">
        {/* Lots list */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 text-base">Lots (FIFO)</h2>
          <p className="text-sm text-gray-400 mb-4">Cliquez sur un lot pour voir les détails</p>
          {lots.length === 0 ? (
            <p className="text-gray-400 text-sm">Aucun lot.</p>
          ) : (
            <div className="space-y-2.5">
              {lots.map((lot, index) => {
                const isSelected = selectedLot?.id === lot.id;
                return (
                  <button
                    key={lot.id}
                    onClick={() => setSelectedLot(lot)}
                    className={`w-full text-left px-4 py-3 rounded-xl border transition-colors ${
                      isSelected
                        ? 'border-l-4 border-l-orange-500 border-orange-200 bg-amber-50'
                        : 'border border-gray-100 hover:border-gray-200 bg-gray-50 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-semibold text-gray-900 text-sm">
                        {lotDisplayId(lot, index)}
                      </span>
                      <StatusBadge status={lot.status} />
                    </div>
                    <p className="text-xs text-gray-500 mb-2">
                      {format(new Date(lot.storage_date), 'dd/MM/yyyy')}
                    </p>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 font-medium border border-amber-200">
                      ⚡ Priorité FIFO #{index + 1}
                    </span>
                    <p className="text-xs text-gray-400 mt-1.5">
                      {lot.warehouse_id}
                      {lot.weight_kg !== undefined && ` • ${lot.weight_kg.toLocaleString('fr-FR')} kg`}
                    </p>
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Lot detail */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          {selectedLot ? (
            <>
              <h2 className="font-bold text-gray-900 text-lg">
                {lotDisplayId(selectedLot, lots.indexOf(selectedLot))}
              </h2>
              <p className="text-sm text-gray-400 mb-5">
                Entré le{' '}
                {format(new Date(selectedLot.storage_date), 'dd/MM/yyyy')} —{' '}
                {selectedLot.status}
              </p>

              {/* Chart legend */}
              <div className="flex items-center gap-5 mb-2 text-xs text-gray-600">
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-red-500 inline-block rounded" />
                  Température (°C)
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-3 h-0.5 bg-green-500 inline-block rounded" />
                  Humidité (%)
                </span>
              </div>

              {/* Recharts dual-axis chart */}
              {chartData.length > 0 ? (
                <div className="mb-5">
                  <ResponsiveContainer width="100%" height={220}>
                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: -10, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" />
                      <XAxis
                        dataKey="date"
                        tick={{ fontSize: 10, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                        interval="preserveStartEnd"
                      />
                      <YAxis
                        yAxisId="temp"
                        tick={{ fontSize: 10, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                        label={{
                          value: '°C',
                          position: 'insideTopLeft',
                          offset: 15,
                          style: { fontSize: 10, fill: '#ef4444' },
                        }}
                      />
                      <YAxis
                        yAxisId="hum"
                        orientation="right"
                        tick={{ fontSize: 10, fill: '#9ca3af' }}
                        tickLine={false}
                        axisLine={false}
                        label={{
                          value: '%',
                          position: 'insideTopRight',
                          offset: 15,
                          style: { fontSize: 10, fill: '#22c55e' },
                        }}
                      />
                      <Tooltip
                        contentStyle={{ fontSize: 12, borderRadius: 8, border: '1px solid #e5e7eb' }}
                      />
                      <ReferenceLine
                        yAxisId="temp"
                        y={threshold.temp}
                        stroke="#EA580C"
                        strokeDasharray="4 4"
                        strokeOpacity={0.4}
                      />
                      <ReferenceLine
                        yAxisId="hum"
                        y={threshold.humidity}
                        stroke="#16a34a"
                        strokeDasharray="4 4"
                        strokeOpacity={0.4}
                      />
                      <Line
                        yAxisId="temp"
                        type="monotone"
                        dataKey="temperature"
                        stroke="#ef4444"
                        strokeWidth={2}
                        dot={false}
                        name="Température"
                      />
                      <Line
                        yAxisId="hum"
                        type="monotone"
                        dataKey="humidity"
                        stroke="#22c55e"
                        strokeWidth={2}
                        dot={false}
                        name="Humidité"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              ) : (
                <div className="h-40 flex items-center justify-center text-gray-400 bg-gray-50 rounded-xl mb-5 text-sm">
                  Aucune mesure disponible
                </div>
              )}

              {/* Current conditions */}
              {latest && (
                <div className="grid grid-cols-2 gap-3 mb-5">
                  <ConditionCard
                    icon={<Thermometer size={14} className="text-gray-400" />}
                    label="Température actuelle"
                    value={`${Number(latest.temperature).toFixed(1)}°C`}
                    ok={tempOk!}
                  />
                  <ConditionCard
                    icon={<Droplets size={14} className="text-gray-400" />}
                    label="Humidité actuelle"
                    value={`${Number(latest.humidity).toFixed(1)}%`}
                    ok={humOk!}
                  />
                </div>
              )}

              {/* Lot metadata */}
              <div className="grid grid-cols-2 gap-x-6 gap-y-3 text-sm">
                {selectedLot.variety && (
                  <InfoField label="Variété" value={selectedLot.variety} />
                )}
                {selectedLot.weight_kg !== undefined && (
                  <InfoField
                    label="Poids"
                    value={`${selectedLot.weight_kg.toLocaleString('fr-FR')} kg`}
                  />
                )}
                <InfoField label="Entrepôt" value={selectedLot.warehouse_id} />
                <InfoField
                  label="Âge du lot"
                  value={`${differenceInDays(new Date(), new Date(selectedLot.storage_date))} jours`}
                />
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-full min-h-48 text-gray-400 text-sm">
              Sélectionnez un lot pour voir les détails
            </div>
          )}
        </div>
      </div>

      {/* Alerts */}
      {allAlerts.length > 0 && (
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <h2 className="font-bold text-gray-900 mb-4">Alertes</h2>
          <div className="space-y-3">
            {allAlerts.map((alert, i) => (
              <div
                key={i}
                className={`flex items-start gap-3 p-3 rounded-xl border ${
                  alert.type === 'périmé'
                    ? 'bg-red-50 border-red-100'
                    : 'bg-amber-50 border-amber-100'
                }`}
              >
                {alert.type === 'périmé' ? (
                  <XCircle size={18} className="text-red-500 shrink-0 mt-0.5" />
                ) : (
                  <AlertTriangle size={18} className="text-amber-500 shrink-0 mt-0.5" />
                )}
                <div>
                  <p className="font-semibold text-gray-900 text-sm">{alert.id}</p>
                  <p className="text-gray-600 text-sm">{alert.msg}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    conforme: 'bg-green-100 text-green-700',
    alerte: 'bg-amber-100 text-amber-700',
    périmé: 'bg-red-100 text-red-700',
    expédié: 'bg-gray-100 text-gray-600',
  };
  return (
    <span
      className={`text-xs px-2 py-0.5 rounded-full font-medium ${
        styles[status] ?? 'bg-gray-100 text-gray-600'
      }`}
    >
      {status}
    </span>
  );
}

function ConditionCard({
  icon,
  label,
  value,
  ok,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  ok: boolean;
}) {
  return (
    <div
      className={`p-4 rounded-xl border ${
        ok ? 'border-gray-200 bg-white' : 'border-orange-200 bg-orange-50'
      }`}
    >
      <p className="text-xs text-gray-500 flex items-center gap-1 mb-1">
        {icon}
        {label}
      </p>
      <p className="text-2xl font-bold text-gray-900">{value}</p>
      <p className={`text-xs mt-0.5 ${ok ? 'text-green-600' : 'text-orange-600'}`}>
        {ok ? '✓ Dans la plage' : '⚠ Hors plage'}
      </p>
    </div>
  );
}

function InfoField({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <p className="text-gray-500 text-xs">{label}</p>
      <p className="font-semibold text-gray-900 text-sm">{value}</p>
    </div>
  );
}
