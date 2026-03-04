import { useState, useEffect } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { getCountries, getLots, getLotMeasurements, getAlerts } from './api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function App() {
  const [countries, setCountries] = useState([]);
  const [countryId, setCountryId] = useState(null);
  const [lots, setLots] = useState([]);
  const [selectedLot, setSelectedLot] = useState(null);
  const [measurements, setMeasurements] = useState([]);
  const [alerts, setAlerts] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    getCountries()
      .then((data) => {
        setCountries(data);
        if (data.length && !countryId) setCountryId(data[0].id);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    if (!countryId) return;
    setError(null);
    setLots([]);
    setSelectedLot(null);
    setMeasurements([]);
    setAlerts(null);
    Promise.all([
      getLots(countryId).then(setLots).catch(() => setLots([])),
      getAlerts(countryId).then(setAlerts).catch(() => setAlerts({ conditions_out_of_range: [], lots_over_one_year: [] })),
    ]);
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

  if (loading) return <div className="loading">Chargement…</div>;
  if (error) return <div className="error">Erreur : {error}</div>;

  const chartData = {
    labels: measurements.map((m) => new Date(m.measured_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })),
    datasets: [
      {
        label: 'Température (°C)',
        data: measurements.map((m) => m.temperature),
        borderColor: '#8b4513',
        backgroundColor: 'rgba(139,69,19,0.1)',
        yAxisID: 'y',
      },
      {
        label: 'Humidité (%)',
        data: measurements.map((m) => m.humidity),
        borderColor: '#2e6b38',
        backgroundColor: 'rgba(46,107,56,0.1)',
        yAxisID: 'y1',
      },
    ],
  };
  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    interaction: { mode: 'index', intersect: false },
    scales: {
      y: { type: 'linear', display: true, position: 'left', title: { display: true, text: '°C' } },
      y1: { type: 'linear', display: true, position: 'right', min: 0, max: 100, title: { display: true, text: '%' }, grid: { drawOnChartArea: false } },
    },
  };

  return (
    <>
      <h1>FutureKawa – Suivi stocks & conditions</h1>

      <div className="country-tabs">
        {countries.map((c) => (
          <button
            key={c.id}
            type="button"
            className={countryId === c.id ? 'active' : ''}
            onClick={() => setCountryId(c.id)}
          >
            {c.name}
          </button>
        ))}
      </div>

      <div className="layout">
        <div className="card">
          <h2>Lots (FIFO)</h2>
          <ul className="lots-list">
            {lots.length === 0 && <li style={{ cursor: 'default' }}>Aucun lot</li>}
            {lots.map((lot) => (
              <li
                key={lot.id}
                className={selectedLot?.id === lot.id ? 'selected' : ''}
                onClick={() => setSelectedLot(lot)}
              >
                <span>
                  {lot.warehouse_id} – {new Date(lot.storage_date).toLocaleDateString('fr-FR')}
                </span>
                <span className={`status ${lot.status}`}>{lot.status}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="card">
          <h2>{selectedLot ? `Lot ${selectedLot.warehouse_id}` : 'Sélectionnez un lot'}</h2>
          {selectedLot && (
            <div className="lot-detail">
              <div className="meta">
                Entré le {new Date(selectedLot.storage_date).toLocaleDateString('fr-FR')} – {selectedLot.status}
              </div>
              {measurements.length > 0 ? (
                <div className="chart-container">
                  <Line data={chartData} options={chartOptions} />
                </div>
              ) : (
                <p className="none">Aucune mesure pour ce lot.</p>
              )}
            </div>
          )}
        </div>

        <div className="card" style={{ gridColumn: '1 / -1' }}>
          <h2>Alertes</h2>
          {alerts && (
            <ul className="alerts-list">
              {alerts.conditions_out_of_range?.length > 0 && (
                <li className="conditions">
                  Conditions hors plage : {alerts.conditions_out_of_range.map((a) => `${a.warehouse_id} (${a.temperature}°C, ${a.humidity}%)`).join(' ; ')}
                </li>
              )}
              {alerts.lots_over_one_year?.length > 0 && (
                <li className="lots-old">
                  Lots &gt; 1 an : {alerts.lots_over_one_year.map((l) => l.id).join(', ')}
                </li>
              )}
              {(!alerts.conditions_out_of_range?.length && !alerts.lots_over_one_year?.length) && (
                <li className="none">Aucune alerte.</li>
              )}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
