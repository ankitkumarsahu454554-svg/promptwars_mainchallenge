import { useState } from 'react';
import { t } from '../i18n/translations';
import { getCustomApiKey, saveCustomApiKey } from '../api';

export default function DemoControlPanel({ lang, simulateSevere, setSimulateSevere, onEditProfile, onClose }) {
  const [apiKeyInput, setApiKeyInput] = useState(getCustomApiKey());
  const [savedStatus, setSavedStatus] = useState('');

  const handleSaveKey = () => {
    saveCustomApiKey(apiKeyInput.trim());
    setSavedStatus('Saved!');
    setTimeout(() => setSavedStatus(''), 2000);
  };

  return (
    <div className="glass-card fade-in" style={{
      margin: '0 20px 16px',
      padding: 20,
      borderTop: '2px solid var(--color-primary)'
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
          ⚙️ {t(lang, 'dashboard.settings')}
        </h3>
        <button
          className="btn btn-ghost btn-sm"
          onClick={onClose}
        >
          ✕
        </button>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
        {/* Custom API Key input */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <label style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', fontWeight: 600 }}>
            Custom Gemini API Key
          </label>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              type="password"
              className="input"
              placeholder="Paste your API key here..."
              value={apiKeyInput}
              onChange={e => setApiKeyInput(e.target.value)}
              id="custom-api-key-input"
              style={{ flex: 1 }}
            />
            <button
              className="btn btn-primary btn-sm"
              onClick={handleSaveKey}
              id="save-api-key-btn"
            >
              {savedStatus || 'Save'}
            </button>
          </div>
          <span style={{ fontSize: '0.75rem', color: 'var(--color-text-muted)' }}>
            Leave empty to use host's API key. If the host key is exhausted, paste your own key.
          </span>
        </div>

        <hr style={{ border: 'none', borderBottom: '1px solid rgba(71,85,105,0.3)' }} />

        {/* Simulate Severe Weather */}
        <button
          className={`btn ${simulateSevere ? 'btn-danger' : 'btn-secondary'}`}
          onClick={() => setSimulateSevere(!simulateSevere)}
          style={{ width: '100%' }}
          id="simulate-severe-btn"
        >
          {simulateSevere ? `🛑 ${t(lang, 'dashboard.stopSimulation')}` : `⛈️ ${t(lang, 'dashboard.simulateSevere')}`}
        </button>

        {simulateSevere && (
          <div style={{
            padding: '10px 14px',
            background: 'rgba(239,68,68,0.1)',
            border: '1px solid rgba(239,68,68,0.3)',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.8rem',
            color: 'var(--color-warning)',
            lineHeight: 1.5
          }}>
            ⚠️ Simulating severe weather conditions. Real weather data is being augmented with high rainfall/wind values. The AI pipeline processes these simulated inputs through the real Gemini API — no output is faked.
          </div>
        )}

        {/* Edit Profile */}
        <button
          className="btn btn-secondary"
          onClick={onEditProfile}
          style={{ width: '100%' }}
          id="edit-profile-btn"
        >
          ✏️ {t(lang, 'dashboard.editProfile')}
        </button>
      </div>
    </div>
  );
}

