import { useState, useCallback, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapContainer, TileLayer, Marker, useMapEvents } from 'react-leaflet';
import { t, LANGUAGES } from '../i18n/translations';
import { saveProfile } from '../api';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix default marker icon
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
  iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
  shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
});

function LocationPicker({ position, setPosition }) {
  useMapEvents({
    click(e) {
      setPosition([e.latlng.lat, e.latlng.lng]);
    }
  });
  return position ? <Marker position={position} /> : null;
}

const STEPS = ['location', 'profile', 'language', 'mobility'];

export default function Onboarding({ onComplete }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(0);
  const [lang, setLang] = useState('en');
  const [detecting, setDetecting] = useState(false);
  const [geoError, setGeoError] = useState('');

  const [profile, setProfile] = useState({
    location: null,        // [lat, lng]
    locationName: '',
    peopleCount: 4,
    hasElderly: false,
    hasChildren: false,
    hasDisabled: false,
    hasPets: false,
    dwellingType: 'apartment',
    floorLevel: 'ground',
    nearRiver: false,
    language: 'en',
    hasVehicle: false,
    needsEvacHelp: false
  });

  const update = (key, value) => {
    setProfile(prev => ({ ...prev, [key]: value }));
  };

  const detectLocation = useCallback(() => {
    setDetecting(true);
    setGeoError('');
    if (!navigator.geolocation) {
      setGeoError('Geolocation not supported by your browser');
      setDetecting(false);
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        update('location', [pos.coords.latitude, pos.coords.longitude]);
        setDetecting(false);
      },
      (err) => {
        setGeoError(err.message || 'Failed to detect location');
        setDetecting(false);
        // Default to Mumbai
        update('location', [19.076, 72.8777]);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, []);

  useEffect(() => {
    // Try to detect location on mount
    detectLocation();
  }, []);

  const canProceed = () => {
    if (step === 0) return profile.location !== null;
    return true;
  };

  const handleNext = () => {
    if (step < STEPS.length - 1) {
      setStep(step + 1);
    }
  };

  const handleBack = () => {
    if (step > 0) setStep(step - 1);
  };

  const handleFinish = () => {
    const finalProfile = { ...profile, language: lang };
    saveProfile(finalProfile);
    onComplete(finalProfile);
    navigate('/dashboard');
  };

  const renderStepContent = () => {
    switch (STEPS[step]) {
      case 'location':
        return (
          <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
              {t(lang, 'onboarding.locationTitle')}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
              {t(lang, 'onboarding.locationDesc')}
            </p>
            
            <button
              className="btn btn-primary btn-lg"
              onClick={detectLocation}
              disabled={detecting}
              style={{ width: '100%', marginBottom: 12 }}
              id="detect-location-btn"
            >
              {detecting ? '📡 Detecting...' : `📍 ${t(lang, 'onboarding.detectLocation')}`}
            </button>

            {geoError && (
              <div style={{ color: 'var(--color-warning)', fontSize: '0.85rem', marginBottom: 12, padding: '8px 12px', background: 'rgba(249,115,22,0.1)', borderRadius: 'var(--radius-sm)' }}>
                ⚠️ {geoError} — Using default location (Mumbai)
              </div>
            )}

            <p style={{ color: 'var(--color-text-muted)', fontSize: '0.85rem', marginBottom: 12, textAlign: 'center' }}>
              {t(lang, 'onboarding.manualPin')}
            </p>

            <div className="map-container" style={{ height: 280 }}>
              <MapContainer
                center={profile.location || [20.5937, 78.9629]}
                zoom={profile.location ? 12 : 5}
                style={{ height: '100%', width: '100%' }}
                id="onboarding-map"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <LocationPicker
                  position={profile.location}
                  setPosition={(pos) => update('location', pos)}
                />
              </MapContainer>
            </div>

            {profile.location && (
              <div style={{ marginTop: 12, fontSize: '0.85rem', color: 'var(--color-primary)' }}>
                📍 {profile.location[0].toFixed(4)}°N, {profile.location[1].toFixed(4)}°E
              </div>
            )}
          </div>
        );

      case 'profile':
        return (
          <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
              {t(lang, 'onboarding.profileTitle')}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
              {t(lang, 'onboarding.profileDesc')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {/* People count */}
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>
                  {t(lang, 'onboarding.peopleCount')}
                </label>
                <input
                  type="number"
                  className="input"
                  value={profile.peopleCount}
                  onChange={e => update('peopleCount', parseInt(e.target.value) || 1)}
                  min={1}
                  max={20}
                  id="people-count-input"
                />
              </div>

              {/* Toggle questions */}
              {['hasElderly', 'hasChildren', 'hasDisabled', 'hasPets'].map(key => (
                <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '0.9rem' }}>{t(lang, `onboarding.${key}`)}</span>
                  <div className="toggle-group">
                    <button
                      className={`toggle-option ${profile[key] ? 'active' : ''}`}
                      onClick={() => update(key, true)}
                    >
                      {t(lang, 'onboarding.yes')}
                    </button>
                    <button
                      className={`toggle-option ${!profile[key] ? 'active' : ''}`}
                      onClick={() => update(key, false)}
                    >
                      {t(lang, 'onboarding.no')}
                    </button>
                  </div>
                </div>
              ))}

              {/* Dwelling type */}
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>
                  {t(lang, 'onboarding.dwellingType')}
                </label>
                <select
                  className="select"
                  value={profile.dwellingType}
                  onChange={e => update('dwellingType', e.target.value)}
                  id="dwelling-type-select"
                >
                  {Object.entries(t(lang, 'onboarding.dwellingTypes')).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Floor level */}
              <div>
                <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', display: 'block', marginBottom: 6 }}>
                  {t(lang, 'onboarding.floorLevel')}
                </label>
                <select
                  className="select"
                  value={profile.floorLevel}
                  onChange={e => update('floorLevel', e.target.value)}
                  id="floor-level-select"
                >
                  {Object.entries(t(lang, 'onboarding.floorLevels')).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>

              {/* Near river */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>{t(lang, 'onboarding.nearRiver')}</span>
                <div className="toggle-group">
                  <button
                    className={`toggle-option ${profile.nearRiver ? 'active' : ''}`}
                    onClick={() => update('nearRiver', true)}
                  >
                    {t(lang, 'onboarding.yes')}
                  </button>
                  <button
                    className={`toggle-option ${!profile.nearRiver ? 'active' : ''}`}
                    onClick={() => update('nearRiver', false)}
                  >
                    {t(lang, 'onboarding.no')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      case 'language':
        return (
          <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
              {t(lang, 'onboarding.languageTitle')}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
              {t(lang, 'onboarding.languageDesc')}
            </p>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(140px, 1fr))', gap: 10 }}>
              {LANGUAGES.map(l => (
                <button
                  key={l.code}
                  className="glass-card"
                  onClick={() => setLang(l.code)}
                  id={`lang-${l.code}-btn`}
                  style={{
                    padding: '16px 12px',
                    textAlign: 'center',
                    cursor: 'pointer',
                    border: lang === l.code ? '2px solid var(--color-primary)' : '1px solid rgba(71,85,105,0.4)',
                    background: lang === l.code ? 'rgba(14,165,233,0.1)' : undefined
                  }}
                >
                  <div style={{ fontSize: '1.2rem', fontWeight: 700, marginBottom: 4 }}>{l.native}</div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)' }}>{l.name}</div>
                </button>
              ))}
            </div>
          </div>
        );

      case 'mobility':
        return (
          <div className="fade-in">
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 8 }}>
              {t(lang, 'onboarding.mobilityTitle')}
            </h2>
            <p style={{ color: 'var(--color-text-muted)', marginBottom: 20 }}>
              {t(lang, 'onboarding.mobilityDesc')}
            </p>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>{t(lang, 'onboarding.hasVehicle')}</span>
                <div className="toggle-group">
                  <button
                    className={`toggle-option ${profile.hasVehicle ? 'active' : ''}`}
                    onClick={() => update('hasVehicle', true)}
                  >
                    {t(lang, 'onboarding.yes')}
                  </button>
                  <button
                    className={`toggle-option ${!profile.hasVehicle ? 'active' : ''}`}
                    onClick={() => update('hasVehicle', false)}
                  >
                    {t(lang, 'onboarding.no')}
                  </button>
                </div>
              </div>

              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '0.9rem' }}>{t(lang, 'onboarding.needsEvacHelp')}</span>
                <div className="toggle-group">
                  <button
                    className={`toggle-option ${profile.needsEvacHelp ? 'active' : ''}`}
                    onClick={() => update('needsEvacHelp', true)}
                  >
                    {t(lang, 'onboarding.yes')}
                  </button>
                  <button
                    className={`toggle-option ${!profile.needsEvacHelp ? 'active' : ''}`}
                    onClick={() => update('needsEvacHelp', false)}
                  >
                    {t(lang, 'onboarding.no')}
                  </button>
                </div>
              </div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-gradient-animated" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="glass-card" style={{ width: '100%', maxWidth: 520, padding: 32 }}>
        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div style={{ fontSize: '40px', marginBottom: 8 }}>🌧️</div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: 800, background: 'linear-gradient(135deg, #38bdf8, #06b6d4)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            {t(lang, 'appName')}
          </h1>
          <p style={{ color: 'var(--color-text-muted)', fontSize: '0.9rem' }}>
            {t(lang, 'tagline')}
          </p>
        </div>

        {/* Step indicator */}
        <div className="step-indicator">
          {STEPS.map((_, i) => (
            <div
              key={i}
              className={`step-dot ${i === step ? 'active' : ''} ${i < step ? 'completed' : ''}`}
            />
          ))}
        </div>

        {/* Step content */}
        {renderStepContent()}

        {/* Navigation */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 24, gap: 12 }}>
          <button
            className="btn btn-secondary"
            onClick={handleBack}
            disabled={step === 0}
            style={{ visibility: step === 0 ? 'hidden' : 'visible' }}
            id="back-btn"
          >
            ← {t(lang, 'onboarding.back')}
          </button>

          {step < STEPS.length - 1 ? (
            <button
              className="btn btn-primary"
              onClick={handleNext}
              disabled={!canProceed()}
              id="next-btn"
            >
              {t(lang, 'onboarding.next')} →
            </button>
          ) : (
            <button
              className="btn btn-primary btn-lg"
              onClick={handleFinish}
              id="start-dashboard-btn"
            >
              🚀 {t(lang, 'onboarding.start')}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
