import { useState, useEffect } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from 'react-leaflet';
import { t } from '../i18n/translations';
import { generateContent, getReports, addReport } from '../api';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

// Red icon for flood reports
const redIcon = new L.Icon({
  iconUrl: 'https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-red.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

function MapClickHandler({ onMapClick }) {
  useMapEvents({ click(e) { onMapClick(e.latlng); } });
  return null;
}

export default function DuringTab({ profile, weather, lang, simulateSevere }) {
  const [safety, setSafety] = useState(null);
  const [safetyLoading, setSafetyLoading] = useState(true);
  const [safetyError, setSafetyError] = useState('');
  const [sosData, setSosData] = useState(null);
  const [sosLoading, setSosLoading] = useState(false);
  const [travelData, setTravelData] = useState(null);
  const [travelLoading, setTravelLoading] = useState(false);
  const [reports, setReports] = useState([]);
  const [showReportForm, setShowReportForm] = useState(false);
  const [reportPin, setReportPin] = useState(null);
  const [reportDesc, setReportDesc] = useState('');
  const [reportSeverity, setReportSeverity] = useState('moderate');
  const [submitting, setSubmitting] = useState(false);

  const fetchSafety = async () => {
    setSafetyLoading(true);
    setSafetyError('');
    try {
      const result = await generateContent('tips', { profile, weather, language: lang, simulateSevere });
      setSafety(result.data);
    } catch (err) {
      setSafetyError(err.message);
    } finally {
      setSafetyLoading(false);
    }
  };

  const fetchTravel = async () => {
    setTravelLoading(true);
    try {
      const result = await generateContent('travel_advisory', { profile, weather, language: lang, simulateSevere });
      setTravelData(result.data);
    } catch (err) {
      console.error(err);
    } finally {
      setTravelLoading(false);
    }
  };

  const fetchSOS = async () => {
    setSosLoading(true);
    try {
      const result = await generateContent('sos_message', { profile, weather, language: lang, simulateSevere });
      setSosData(result.data);
    } catch (err) {
      console.error(err);
    } finally {
      setSosLoading(false);
    }
  };

  const fetchReports = async () => {
    try {
      const data = await getReports(profile.location?.[0], profile.location?.[1], 50);
      setReports(data);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    fetchSafety();
    fetchTravel();
    fetchReports();
  }, [lang, simulateSevere]);

  const handleSubmitReport = async () => {
    if (!reportPin || !reportDesc.trim()) return;
    setSubmitting(true);
    try {
      await addReport({
        lat: reportPin.lat,
        lng: reportPin.lng,
        description: reportDesc,
        severity: reportSeverity
      });
      setReportDesc('');
      setReportPin(null);
      setShowReportForm(false);
      fetchReports();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const shareWhatsApp = (msg) => {
    const url = `https://wa.me/?text=${encodeURIComponent(msg)}`;
    window.open(url, '_blank');
  };

  const RISK_COLORS_MAP = {
    safe: '#22c55e', caution: '#eab308', avoid: '#ef4444'
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Real-time Safety Tips */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            ⚡ {t(lang, 'dashboard.safetyTips')}
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={fetchSafety}>🔄</button>
        </div>

        {safetyLoading ? (
          <div>
            {[1,2,3].map(i => <div key={i} className="skeleton skeleton-card" />)}
          </div>
        ) : safetyError ? (
          <div style={{ color: 'var(--color-warning)', cursor: 'pointer' }} onClick={fetchSafety}>
            ⚠️ {safetyError}
          </div>
        ) : safety?.tips ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {safety.tips.map(tip => (
              <div key={tip.id} style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255,255,255,0.03)',
                borderLeft: `3px solid ${tip.priority === 'high' ? 'var(--color-severe)' : 'var(--color-primary)'}`
              }}>
                <div style={{ fontWeight: 600, marginBottom: 4 }}>{tip.title}</div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>{tip.description}</div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Travel Advisory */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            🚗 {t(lang, 'dashboard.travelAdvisory')}
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={fetchTravel}>🔄</button>
        </div>

        {travelLoading ? (
          <div>
            <div className="skeleton skeleton-card" />
          </div>
        ) : travelData ? (
          <div>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 6,
              padding: '6px 14px',
              borderRadius: 999,
              background: `${RISK_COLORS_MAP[travelData.riskLevel] || '#64748b'}20`,
              color: RISK_COLORS_MAP[travelData.riskLevel] || '#64748b',
              fontWeight: 600,
              fontSize: '0.85rem',
              marginBottom: 12,
              textTransform: 'uppercase'
            }}>
              ● {travelData.riskLevel}
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', marginBottom: 12, lineHeight: 1.5 }}>
              {travelData.summary}
            </p>
            {travelData.recommendations?.map(rec => (
              <div key={rec.id} style={{ padding: '6px 0', fontSize: '0.85rem', display: 'flex', gap: 8 }}>
                <span>•</span>
                <span>{rec.text}</span>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* SOS Message Generator */}
      <div className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
          🆘 {t(lang, 'dashboard.sosMessage')}
        </h3>

        {!sosData ? (
          <button
            className="sos-btn"
            onClick={fetchSOS}
            disabled={sosLoading}
            style={{ width: '100%' }}
            id="generate-sos-btn"
          >
            {sosLoading ? '⏳ Generating...' : '🆘 Generate SOS Message'}
          </button>
        ) : (
          <div>
            <div style={{
              padding: 14,
              background: 'rgba(239,68,68,0.1)',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 'var(--radius-sm)',
              marginBottom: 12,
              fontSize: '0.9rem',
              lineHeight: 1.6
            }}>
              {sosData.message}
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={() => shareWhatsApp(sosData.message)}
                id="share-whatsapp-btn"
              >
                📱 {t(lang, 'dashboard.shareWhatsApp')}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => navigator.clipboard?.writeText(sosData.message)}
              >
                📋 Copy
              </button>
              <button
                className="btn btn-ghost"
                onClick={fetchSOS}
              >
                🔄
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Community Flood Map */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            🗺️ {t(lang, 'dashboard.floodMap')}
          </h3>
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowReportForm(!showReportForm)}
            id="add-report-btn"
          >
            📍 {t(lang, 'dashboard.addReport')}
          </button>
        </div>

        <div className="map-container" style={{ height: 300, marginBottom: showReportForm ? 16 : 0 }}>
          <MapContainer
            center={profile.location || [20.5937, 78.9629]}
            zoom={profile.location ? 11 : 5}
            style={{ height: '100%', width: '100%' }}
            id="flood-map"
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            {/* User location */}
            {profile.location && (
              <Marker position={profile.location}>
                <Popup>📍 Your location</Popup>
              </Marker>
            )}
            {/* Flood reports */}
            {reports.map(report => (
              <Marker key={report.id} position={[report.lat, report.lng]} icon={redIcon}>
                <Popup>
                  <div style={{ color: '#1e293b' }}>
                    <strong>🚨 {report.severity}</strong>
                    <br />
                    {report.description}
                    <br />
                    <small>{new Date(report.timestamp).toLocaleString()}</small>
                  </div>
                </Popup>
              </Marker>
            ))}
            {/* Report placement pin */}
            {showReportForm && (
              <MapClickHandler onMapClick={(latlng) => setReportPin(latlng)} />
            )}
            {reportPin && (
              <Marker position={[reportPin.lat, reportPin.lng]} icon={redIcon}>
                <Popup>New report location</Popup>
              </Marker>
            )}
          </MapContainer>
        </div>

        {showReportForm && (
          <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
              📍 Tap the map to pin the flood location, then describe it below.
            </p>
            <textarea
              className="input"
              placeholder="Describe the flooding..."
              value={reportDesc}
              onChange={e => setReportDesc(e.target.value)}
              rows={3}
              style={{ resize: 'vertical' }}
              id="report-description-input"
            />
            <select
              className="select"
              value={reportSeverity}
              onChange={e => setReportSeverity(e.target.value)}
              id="report-severity-select"
            >
              <option value="low">Low — Minor waterlogging</option>
              <option value="moderate">Moderate — Road flooding</option>
              <option value="high">High — Significant flooding</option>
              <option value="critical">Critical — Life-threatening</option>
            </select>
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                className="btn btn-primary"
                onClick={handleSubmitReport}
                disabled={!reportPin || !reportDesc.trim() || submitting}
                id="submit-report-btn"
              >
                {submitting ? '⏳ Submitting...' : '📍 Submit Report'}
              </button>
              <button
                className="btn btn-secondary"
                onClick={() => { setShowReportForm(false); setReportPin(null); }}
              >
                Cancel
              </button>
            </div>
          </div>
        )}

        {reports.length > 0 && (
          <div style={{ marginTop: 12, fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>
            📊 {reports.length} community report{reports.length > 1 ? 's' : ''} nearby
          </div>
        )}
      </div>
    </div>
  );
}
