import { useState, useEffect } from 'react';
import { t } from '../i18n/translations';
import { generateContent, loadCheckedItems, saveCheckedItems } from '../api';

export default function BeforeTab({ profile, weather, lang, simulateSevere }) {
  const [checklist, setChecklist] = useState(null);
  const [tips, setTips] = useState(null);
  const [checklistLoading, setChecklistLoading] = useState(true);
  const [tipsLoading, setTipsLoading] = useState(true);
  const [checklistError, setChecklistError] = useState('');
  const [tipsError, setTipsError] = useState('');
  const [checkedItems, setCheckedItems] = useState(loadCheckedItems());

  const fetchChecklist = async () => {
    setChecklistLoading(true);
    setChecklistError('');
    try {
      const result = await generateContent('checklist', { profile, weather, language: lang, simulateSevere });
      setChecklist(result.data);
    } catch (err) {
      setChecklistError(err.message);
    } finally {
      setChecklistLoading(false);
    }
  };

  const fetchTips = async () => {
    setTipsLoading(true);
    setTipsError('');
    try {
      const result = await generateContent('tips', { profile, weather, language: lang, simulateSevere });
      setTips(result.data);
    } catch (err) {
      setTipsError(err.message);
    } finally {
      setTipsLoading(false);
    }
  };

  useEffect(() => {
    fetchChecklist();
    fetchTips();
  }, [lang, simulateSevere]);

  const toggleCheck = (itemId) => {
    const updated = checkedItems.includes(itemId)
      ? checkedItems.filter(id => id !== itemId)
      : [...checkedItems, itemId];
    setCheckedItems(updated);
    saveCheckedItems(updated);
  };

  const progress = checklist?.items
    ? Math.round((checkedItems.filter(id => checklist.items.some(item => item.id === id)).length / checklist.items.length) * 100)
    : 0;

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
      {/* Emergency Checklist */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            📋 {t(lang, 'dashboard.checklist')}
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={fetchChecklist} id="refresh-checklist-btn">
            🔄
          </button>
        </div>

        {checklistLoading ? (
          <div>
            {[1,2,3,4,5].map(i => (
              <div key={i} className="skeleton skeleton-text" style={{ width: `${70 + Math.random()*25}%`, height: 18, marginBottom: 12 }} />
            ))}
          </div>
        ) : checklistError ? (
          <div style={{ color: 'var(--color-warning)', cursor: 'pointer', padding: 12 }} onClick={fetchChecklist}>
            ⚠️ {checklistError}
            <div style={{ fontSize: '0.8rem', marginTop: 4 }}>{t(lang, 'dashboard.error')}</div>
          </div>
        ) : checklist ? (
          <>
            {/* Progress bar */}
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: 'var(--color-text-muted)', marginBottom: 6 }}>
                <span>{checklist.title}</span>
                <span>{progress}%</span>
              </div>
              <div style={{ height: 6, background: 'var(--color-bg)', borderRadius: 3, overflow: 'hidden' }}>
                <div style={{
                  height: '100%',
                  width: `${progress}%`,
                  background: 'linear-gradient(90deg, var(--color-primary), var(--color-accent))',
                  borderRadius: 3,
                  transition: 'width 0.3s ease'
                }} />
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column' }}>
              {checklist.items?.map(item => {
                const isChecked = checkedItems.includes(item.id);
                return (
                  <label
                    key={item.id}
                    className={`checkbox-item ${isChecked ? 'checked' : ''}`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleCheck(item.id)}
                    />
                    <div>
                      <span className="checkbox-label">{item.text}</span>
                      {item.category && (
                        <span style={{
                          display: 'inline-block',
                          marginLeft: 8,
                          padding: '2px 8px',
                          fontSize: '0.7rem',
                          borderRadius: 999,
                          background: 'rgba(14,165,233,0.15)',
                          color: 'var(--color-primary)',
                          fontWeight: 500
                        }}>
                          {item.category}
                        </span>
                      )}
                    </div>
                  </label>
                );
              })}
            </div>
          </>
        ) : null}
      </div>

      {/* Home Readiness Tips */}
      <div className="glass-card" style={{ padding: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
          <h3 style={{ fontSize: '1.1rem', fontWeight: 700 }}>
            🏠 {t(lang, 'dashboard.tips')}
          </h3>
          <button className="btn btn-ghost btn-sm" onClick={fetchTips} id="refresh-tips-btn">
            🔄
          </button>
        </div>

        {tipsLoading ? (
          <div>
            {[1,2,3].map(i => (
              <div key={i} className="skeleton skeleton-card" />
            ))}
          </div>
        ) : tipsError ? (
          <div style={{ color: 'var(--color-warning)', cursor: 'pointer', padding: 12 }} onClick={fetchTips}>
            ⚠️ {tipsError}
          </div>
        ) : tips ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {tips.tips?.map(tip => (
              <div key={tip.id} style={{
                padding: '14px 16px',
                borderRadius: 'var(--radius-sm)',
                background: 'rgba(255,255,255,0.03)',
                borderLeft: `3px solid ${
                  tip.priority === 'high' ? 'var(--color-severe)' :
                  tip.priority === 'medium' ? 'var(--color-warning)' :
                  'var(--color-primary)'
                }`
              }}>
                <div style={{ fontWeight: 600, marginBottom: 4, fontSize: '0.95rem' }}>
                  {tip.title}
                  <span style={{
                    marginLeft: 8,
                    fontSize: '0.7rem',
                    padding: '2px 6px',
                    borderRadius: 4,
                    background: tip.priority === 'high' ? 'rgba(239,68,68,0.15)' : 'rgba(14,165,233,0.15)',
                    color: tip.priority === 'high' ? 'var(--color-severe)' : 'var(--color-primary)'
                  }}>
                    {tip.priority}
                  </span>
                </div>
                <div style={{ fontSize: '0.85rem', color: 'var(--color-text-muted)', lineHeight: 1.5 }}>
                  {tip.description}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </div>
  );
}
