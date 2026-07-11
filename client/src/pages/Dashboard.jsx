import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { t } from '../i18n/translations';
import { fetchWeather, generateContent, saveProfile } from '../api';
import BeforeTab from '../components/BeforeTab';
import DuringTab from '../components/DuringTab';
import AfterTab from '../components/AfterTab';
import ChatWidget from '../components/ChatWidget';
import AlertSystem from '../components/AlertSystem';
import DemoControlPanel from '../components/DemoControlPanel';

const RISK_COLORS = {
  safe: '#22c55e',
  watch: '#eab308',
  warning: '#f97316',
  severe: '#ef4444',
  unknown: '#64748b'
};

const RISK_ICONS = {
  safe: '☀️',
  watch: '🌤️',
  warning: '⛈️',
  severe: '🌊',
  unknown: '⏳'
};

export default function Dashboard({ profile, setProfile }) {
  const navigate = useNavigate();
  const lang = profile.language || 'en';
  const [activeTab, setActiveTab] = useState('before');
  const [weather, setWeather] = useState(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState('');
  const [weatherSummary, setWeatherSummary] = useState(null);
  const [summaryLoading, setSummaryLoading] = useState(false);
  const [simulateSevere, setSimulateSevere] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [isFallbackMode, setIsFallbackMode] = useState(false);

  const loadWeather = useCallback(async () => {
    if (!profile.location) return;
    setWeatherLoading(true);
    setWeatherError('');
    try {
      const data = await fetchWeather(profile.location[0], profile.location[1]);
      setWeather(data);
      setLastUpdated(new Date());
      setWeatherLoading(false);

      // Now get AI summary
      setSummaryLoading(true);
      try {
        const result = await generateContent('weather_summary', {
          profile,
          weather: data,
          language: lang,
          simulateSevere
        });
        setWeatherSummary(result.data);
        setIsFallbackMode(result.isFallback);
      } catch (err) {
        console.error('Weather summary error:', err);
      } finally {
        setSummaryLoading(false);
      }
    } catch (err) {
      setWeatherError(err.message);
      setWeatherLoading(false);
    }
  }, [profile, lang, simulateSevere]);

  useEffect(() => {
    loadWeather();
  }, [loadWeather]);

  const riskLevel = simulateSevere ? 'severe' : (weather?.riskLevel || 'unknown');
  const riskColor = RISK_COLORS[riskLevel];

  const handleEditProfile = () => {
    localStorage.removeItem('varshasetu_profile');
    setProfile(null);
    navigate('/');
  };

  return (
    <div className="bg-gradient-animated" style={{ minHeight: '100vh' }}>
      {/* Header */}
      <header style={{
        padding: '16px 20px',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        borderBottom: '1px solid rgba(71,85,105,0.3)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: '28px' }}>🌧️</span>
          <h1 style={{
            fontSize: '1.3rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #38bdf8, #06b6d4)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent'
          }}>
            {t(lang, 'appName')}
          </h1>
          {isFallbackMode && (
            <span style={{
              fontSize: '0.7rem',
              background: 'rgba(239, 68, 68, 0.15)',
              color: 'var(--color-severe)',
              border: '1px solid rgba(239, 68, 68, 0.3)',
              padding: '2px 8px',
              borderRadius: '4px',
              fontWeight: '600',
              display: 'inline-flex',
              alignItems: 'center',
              cursor: 'pointer'
            }} onClick={() => setShowSettings(true)}>
              ⚠️ Offline Mode
            </span>
          )}
        </div>
        <button
          className="btn btn-ghost"
          onClick={() => setShowSettings(!showSettings)}
          id="settings-btn"
          style={{ fontSize: '1.2rem' }}
        >
          ⚙️
        </button>
      </header>


      {/* Settings Panel */}
      {showSettings && (
        <DemoControlPanel
          lang={lang}
          simulateSevere={simulateSevere}
          setSimulateSevere={setSimulateSevere}
          onEditProfile={handleEditProfile}
          onClose={() => setShowSettings(false)}
        />
      )}

      {/* Weather Banner */}
      <div className="glass-card fade-in" style={{
        margin: '16px 20px',
        padding: '20px',
        borderLeft: `4px solid ${riskColor}`
      }}>
        {weatherLoading ? (
          <div>
            <div className="skeleton skeleton-text" style={{ width: '60%' }} />
            <div className="skeleton skeleton-text" style={{ width: '90%' }} />
            <div className="skeleton skeleton-text short" />
          </div>
        ) : weatherError ? (
          <div
            style={{ color: 'var(--color-warning)', cursor: 'pointer' }}
            onClick={loadWeather}
          >
            ⚠️ {t(lang, 'dashboard.error')}
            <div style={{ fontSize: '0.8rem', marginTop: 4 }}>{weatherError}</div>
          </div>
        ) : (
          <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: '32px' }}>{RISK_ICONS[riskLevel]}</span>
                <div>
                  <div className={`risk-badge risk-${riskLevel}`} style={{ color: riskColor, borderColor: `${riskColor}40`, background: `${riskColor}15` }}>
                    <span style={{ width: 8, height: 8, borderRadius: '50%', background: riskColor, display: 'inline-block', animation: riskLevel === 'severe' ? 'pulse-dot 1s ease-in-out infinite' : 'none' }} />
                    {t(lang, `dashboard.riskLevels.${riskLevel}`)}
                  </div>
                  {weather?.current && (
                    <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginTop: 6 }}>
                      {weather.current.temperature_2m}°C • 💨 {weather.current.wind_speed_10m} km/h • 🌧️ {weather.current.rain ?? 0} mm
                    </div>
                  )}
                </div>
              </div>
              <button className="btn btn-ghost btn-sm" onClick={loadWeather} id="refresh-weather-btn">
                🔄 {t(lang, 'dashboard.refresh')}
              </button>
            </div>

            {summaryLoading ? (
              <div>
                <div className="skeleton skeleton-text" style={{ width: '95%' }} />
                <div className="skeleton skeleton-text medium" />
              </div>
            ) : weatherSummary ? (
              <div>
                <div style={{ fontWeight: 600, marginBottom: 6 }}>{weatherSummary.headline}</div>
                <div style={{ fontSize: '0.9rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                  {weatherSummary.detail}
                </div>
                {weatherSummary.advice && (
                  <div style={{ marginTop: 10, padding: '10px 14px', borderRadius: 'var(--radius-sm)', background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', fontSize: '0.9rem' }}>
                    💡 {weatherSummary.advice}
                  </div>
                )}
              </div>
            ) : null}

            {lastUpdated && (
              <div style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)', marginTop: 8 }}>
                {t(lang, 'dashboard.lastUpdated')}: {lastUpdated.toLocaleTimeString()}
              </div>
            )}
          </>
        )}
      </div>

      {/* Tabs */}
      <div style={{ padding: '0 20px', marginBottom: 16 }}>
        <div className="tabs">
          {['before', 'during', 'after'].map(tab => (
            <button
              key={tab}
              className={`tab ${activeTab === tab ? 'active' : ''}`}
              onClick={() => setActiveTab(tab)}
              id={`tab-${tab}`}
            >
              {tab === 'before' ? '🛡️' : tab === 'during' ? '⚡' : '🔧'}{' '}
              {t(lang, `dashboard.${tab}`)}
            </button>
          ))}
        </div>
      </div>

      {/* Tab Content */}
      <div style={{ padding: '0 20px 100px' }}>
        {activeTab === 'before' && (
          <BeforeTab profile={profile} weather={weather} lang={lang} simulateSevere={simulateSevere} />
        )}
        {activeTab === 'during' && (
          <DuringTab profile={profile} weather={weather} lang={lang} simulateSevere={simulateSevere} />
        )}
        {activeTab === 'after' && (
          <AfterTab profile={profile} weather={weather} lang={lang} simulateSevere={simulateSevere} />
        )}
      </div>

      {/* Chat Widget */}
      <ChatWidget profile={profile} weather={weather} lang={lang} />

      {/* Alert System */}
      <AlertSystem
        profile={profile}
        weather={weather}
        lang={lang}
        simulateSevere={simulateSevere}
      />
    </div>
  );
}
