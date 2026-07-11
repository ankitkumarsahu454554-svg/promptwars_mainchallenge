import { useState, useEffect } from 'react';
import { t } from '../i18n/translations';
import { generateContent } from '../api';

export default function AfterTab({ profile, weather, lang, simulateSevere }) {
  const [recovery, setRecovery] = useState(null);
  const [recoveryLoading, setRecoveryLoading] = useState(true);
  const [recoveryError, setRecoveryError] = useState('');
  const [damageReport, setDamageReport] = useState(null);
  const [damageLoading, setDamageLoading] = useState(false);

  const fetchRecovery = async () => {
    setRecoveryLoading(true);
    setRecoveryError('');
    try {
      const result = await generateContent('recovery_guidance', { profile, weather, language: lang, simulateSevere });
      setRecovery(result.data);
    } catch (err) {
      setRecoveryError(err.message);
    } finally {
      setRecoveryLoading(false);
    }
  };

  const fetchDamageReport = async () => {
    setDamageLoading(true);
    try {
      const result = await generateContent('damage_report', { profile, weather, language: lang, simulateSevere });
      setDamageReport(result.data);
    } catch (err) {
      console.error(err);
    } finally {
      setDamageLoading(false);
    }
  };

  useEffect(() => {
    fetchRecovery();
  }, [lang, simulateSevere]);

  const PRIORITY_COLORS = {
    high: 'var(--color-severe)',
    medium: 'var(--color-warning)',
    low: 'var(--color-primary)'
  };

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Recovery Guide */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            🔧 {t(lang, 'dashboard.recoveryGuide')}
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={fetchRecovery}>🔄</button>
        </div>

        {recoveryLoading ? (
          <div>
            {[1,2,3].map(i => <div key={i} className="skeleton skeleton-card" />)}
          </div>
        ) : recoveryError ? (
          <div style={{ color: 'var(--color-warning)', cursor: 'pointer' }} onClick={fetchRecovery}>
            ⚠️ {recoveryError}
          </div>
        ) : recovery?.phases ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {recovery.phases.map((phase, idx) => (
              <div key={phase.id || idx} style={{
                padding: '16px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(71,85,105,0.3)'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                  <div style={{ fontWeight: 700, fontSize: '1rem' }}>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: 24,
                      height: 24,
                      borderRadius: '50%',
                      background: 'var(--color-primary)',
                      color: 'white',
                      fontSize: '0.75rem',
                      marginRight: 8
                    }}>
                      {idx + 1}
                    </span>
                    {phase.name}
                  </div>
                  {phase.duration && (
                    <span style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', padding: '2px 8px', background: 'rgba(14,165,233,0.1)', borderRadius: 4 }}>
                      ⏱️ {phase.duration}
                    </span>
                  )}
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {phase.tasks?.map(task => (
                    <div key={task.id} style={{
                      display: 'flex',
                      gap: 8,
                      padding: '8px 10px',
                      borderRadius: 4,
                      borderLeft: `3px solid ${PRIORITY_COLORS[task.priority] || 'var(--color-primary)'}`,
                      fontSize: '0.85rem'
                    }}>
                      <span style={{ color: PRIORITY_COLORS[task.priority], fontWeight: 600, fontSize: '0.7rem', textTransform: 'uppercase', minWidth: 48 }}>
                        {task.priority}
                      </span>
                      <span>{task.text}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>

      {/* Health Warnings */}
      {recovery?.healthWarnings && (
        <div className="glass-card" style={{ padding: 20 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
            🏥 {t(lang, 'dashboard.healthWarnings')}
          </h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {recovery.healthWarnings.map(hw => (
              <div key={hw.id} style={{
                padding: '12px 14px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(239,68,68,0.05)',
                border: '1px solid rgba(239,68,68,0.15)'
              }}>
                <div style={{ fontWeight: 600, marginBottom: 4, color: 'var(--color-warning)' }}>
                  ⚠️ {hw.disease}
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)' }}>
                  {hw.prevention}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Damage Report Generator */}
      <div className="glass-card" style={{ padding: 20 }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: 16 }}>
          📝 {t(lang, 'dashboard.damageReport')}
        </h3>

        {!damageReport ? (
          <button
            className="btn btn-primary"
            onClick={fetchDamageReport}
            disabled={damageLoading}
            style={{ width: '100%' }}
            id="generate-damage-report-btn"
          >
            {damageLoading ? '⏳ Generating...' : '📝 Generate Damage Report Template'}
          </button>
        ) : (
          <div>
            <div style={{ marginBottom: 16, fontWeight: 600 }}>{damageReport.title}</div>

            {damageReport.sections?.map(section => (
              <div key={section.id} style={{ marginBottom: 16 }}>
                <div style={{
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  color: 'var(--color-primary)',
                  marginBottom: 8,
                  padding: '4px 10px',
                  background: 'rgba(14,165,233,0.1)',
                  borderRadius: 4,
                  display: 'inline-block'
                }}>
                  {section.category}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                  {section.questions?.map((q, i) => (
                    <div key={i} style={{ fontSize: '0.85rem', display: 'flex', gap: 8 }}>
                      <span style={{ color: 'var(--color-text-muted)' }}>•</span>
                      <span>{q}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}

            {damageReport.template && (
              <div style={{ marginTop: 16 }}>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', marginBottom: 8 }}>
                  📄 Pre-filled narrative template:
                </div>
                <textarea
                  className="input"
                  defaultValue={damageReport.template}
                  rows={6}
                  style={{ resize: 'vertical', fontSize: '0.85rem' }}
                  id="damage-report-template"
                />
                <button
                  className="btn btn-secondary btn-sm"
                  style={{ marginTop: 8 }}
                  onClick={() => navigator.clipboard?.writeText(damageReport.template)}
                >
                  📋 Copy Template
                </button>
              </div>
            )}

            <button
              className="btn btn-ghost btn-sm"
              style={{ marginTop: 12 }}
              onClick={fetchDamageReport}
            >
              🔄 Regenerate
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
