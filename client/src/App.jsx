import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Onboarding from './pages/Onboarding';
import Dashboard from './pages/Dashboard';
import { loadProfile } from './api';
import './index.css';

function App() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const saved = loadProfile();
    if (saved) setProfile(saved);
    setLoading(false);
  }, []);

  if (loading) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'var(--color-bg)'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🌧️</div>
          <div style={{ color: 'var(--color-text-muted)' }}>Loading VarshaSetu...</div>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={
            profile
              ? <Navigate to="/dashboard" replace />
              : <Onboarding onComplete={(p) => setProfile(p)} />
          }
        />
        <Route
          path="/dashboard"
          element={
            profile
              ? <Dashboard profile={profile} setProfile={setProfile} />
              : <Navigate to="/" replace />
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
