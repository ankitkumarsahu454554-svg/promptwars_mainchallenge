import { useState, useEffect, useRef } from 'react';
import { t } from '../i18n/translations';
import { fetchWeather, generateContent } from '../api';

export default function AlertSystem({ profile, weather, lang, simulateSevere }) {
  const [alert, setAlert] = useState(null);
  const [visible, setVisible] = useState(false);
  const intervalRef = useRef(null);
  const lastRiskRef = useRef('safe');

  const checkForAlerts = async () => {
    if (!profile.location) return;

    try {
      const data = await fetchWeather(profile.location[0], profile.location[1]);
      const currentRisk = simulateSevere ? 'severe' : (data.riskLevel || 'safe');

      // Only alert on escalation
      const riskOrder = { safe: 0, watch: 1, warning: 2, severe: 3 };
      if (riskOrder[currentRisk] > riskOrder[lastRiskRef.current]) {
        // Generate alert via Gemini
        try {
          const result = await generateContent('alert', {
            profile,
            weather: data,
            language: lang,
            simulateSevere
          });

          setAlert(result.data);
          setVisible(true);

          // Auto-dismiss after 15 seconds
          setTimeout(() => setVisible(false), 15000);
        } catch (err) {
          console.error('Alert generation error:', err);
        }
      }

      lastRiskRef.current = currentRisk;
    } catch (err) {
      console.error('Alert check error:', err);
    }
  };

  useEffect(() => {
    // Check immediately if simulating severe
    if (simulateSevere) {
      lastRiskRef.current = 'safe'; // Reset to trigger alert
      checkForAlerts();
    }
  }, [simulateSevere]);

  useEffect(() => {
    // Poll every 5 minutes
    intervalRef.current = setInterval(checkForAlerts, 5 * 60 * 1000);
    return () => clearInterval(intervalRef.current);
  }, [profile, lang, simulateSevere]);

  if (!visible || !alert) return null;

  const severityClass = alert.severity === 'critical' ? 'toast-severe' : alert.severity === 'warning' ? 'toast-warning' : '';

  return (
    <div className={`toast ${severityClass}`} id="alert-toast" style={{ maxWidth: 420 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 }}>
        <div style={{ fontWeight: 700, fontSize: '0.95rem' }}>
          {alert.severity === 'critical' ? '🚨' : alert.severity === 'warning' ? '⚠️' : 'ℹ️'}{' '}
          {alert.title}
        </div>
        <button
          onClick={() => setVisible(false)}
          style={{ background: 'none', border: 'none', color: 'var(--color-text-muted)', cursor: 'pointer', fontSize: '1.2rem', padding: 0, lineHeight: 1 }}
          id="dismiss-alert-btn"
        >
          ✕
        </button>
      </div>
      <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 10, lineHeight: 1.5 }}>
        {alert.message}
      </div>
      {alert.actions && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {alert.actions.map(action => (
            <div key={action.id} style={{ fontSize: '0.8rem', display: 'flex', gap: 6 }}>
              <span>→</span>
              <span>{action.text}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
