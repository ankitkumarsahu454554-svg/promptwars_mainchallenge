import { useState, useRef, useEffect } from 'react';
import { t } from '../i18n/translations';
import { generateContent } from '../api';

export default function ChatWidget({ profile, weather, lang }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;

    const userMsg = { role: 'user', text: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const result = await generateContent('chat', {
        profile,
        weather,
        language: lang,
        message: userMsg.text
      });
      setMessages(prev => [...prev, { role: 'assistant', text: result.data?.response || 'No response received.' }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: 'error', text: err.message }]);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <>
      {/* Floating Action Button */}
      <button
        className="chat-fab"
        onClick={() => setIsOpen(!isOpen)}
        id="chat-fab"
        aria-label="Open chat"
      >
        {isOpen ? '✕' : '💬'}
      </button>

      {/* Chat Panel */}
      {isOpen && (
        <div className="chat-panel glass-card" id="chat-panel">
          {/* Header */}
          <div style={{
            padding: '16px 20px',
            borderBottom: '1px solid rgba(71,85,105,0.4)',
            background: 'rgba(14,165,233,0.1)'
          }}>
            <h3 style={{ fontSize: '1rem', fontWeight: 700 }}>
              🌧️ {t(lang, 'chat.title')}
            </h3>
          </div>

          {/* Messages */}
          <div style={{
            flex: 1,
            overflow: 'auto',
            padding: '12px 16px',
            display: 'flex',
            flexDirection: 'column',
            gap: 10,
            maxHeight: 360,
            minHeight: 200
          }}>
            {messages.length === 0 && (
              <div style={{ textAlign: 'center', padding: '40px 0', color: 'var(--color-text-muted)', fontSize: '0.85rem' }}>
                💬 Ask anything about monsoon safety, preparedness, or your household-specific guidance.
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={i}
                style={{
                  alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                  maxWidth: '85%',
                  padding: '10px 14px',
                  borderRadius: msg.role === 'user'
                    ? '14px 14px 4px 14px'
                    : '14px 14px 14px 4px',
                  background: msg.role === 'user'
                    ? 'linear-gradient(135deg, var(--color-primary), var(--color-accent))'
                    : msg.role === 'error'
                      ? 'rgba(239,68,68,0.15)'
                      : 'var(--color-bg-elevated)',
                  color: msg.role === 'error' ? 'var(--color-severe)' : 'var(--color-text)',
                  fontSize: '0.85rem',
                  lineHeight: 1.5
                }}
              >
                {msg.text}
              </div>
            ))}

            {loading && (
              <div style={{
                alignSelf: 'flex-start',
                padding: '10px 14px',
                borderRadius: '14px 14px 14px 4px',
                background: 'var(--color-bg-elevated)',
                fontSize: '0.85rem',
                color: 'var(--color-text-muted)'
              }}>
                <span style={{ display: 'inline-flex', gap: 4 }}>
                  <span style={{ animation: 'pulse-dot 1s ease-in-out infinite' }}>●</span>
                  <span style={{ animation: 'pulse-dot 1s ease-in-out 0.2s infinite' }}>●</span>
                  <span style={{ animation: 'pulse-dot 1s ease-in-out 0.4s infinite' }}>●</span>
                </span>{' '}
                {t(lang, 'chat.thinking')}
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <div style={{
            padding: '12px 16px',
            borderTop: '1px solid rgba(71,85,105,0.4)',
            display: 'flex',
            gap: 8
          }}>
            <input
              className="input"
              placeholder={t(lang, 'chat.placeholder')}
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={loading}
              id="chat-input"
              style={{ flex: 1 }}
            />
            <button
              className="btn btn-primary"
              onClick={sendMessage}
              disabled={!input.trim() || loading}
              id="chat-send-btn"
            >
              {t(lang, 'chat.send')}
            </button>
          </div>
        </div>
      )}
    </>
  );
}
