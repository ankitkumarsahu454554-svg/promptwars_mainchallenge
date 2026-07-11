const API_BASE = '/api';

export async function fetchWeather(lat, lng) {
  const res = await fetch(`${API_BASE}/weather?lat=${lat}&lng=${lng}`);
  if (!res.ok) throw new Error(`Weather API error: ${res.status}`);
  return res.json();
}

function cleanErrorMessage(msg) {
  if (!msg) return 'Something went wrong. Please try again.';
  if (msg.includes('429') || msg.includes('quota') || msg.includes('Too Many Requests')) {
    return 'AI service is temporarily busy (rate limit reached). Please wait a moment and try again.';
  }
  if (msg.includes('403') || msg.includes('API_KEY')) {
    return 'API key issue. Please check your Gemini API key configuration.';
  }
  if (msg.includes('500') || msg.includes('502') || msg.includes('503')) {
    return 'AI service is temporarily unavailable. Please try again shortly.';
  }
  // Truncate very long error messages
  return msg.length > 150 ? msg.slice(0, 150) + '...' : msg;
}

export function getCustomApiKey() {
  return localStorage.getItem('varshasetu_custom_api_key') || '';
}

export function saveCustomApiKey(key) {
  if (key) {
    localStorage.setItem('varshasetu_custom_api_key', key);
  } else {
    localStorage.removeItem('varshasetu_custom_api_key');
  }
}

export async function generateContent(task, { profile, weather, language, message, simulateSevere } = {}) {
  const customKey = getCustomApiKey();
  const headers = { 'Content-Type': 'application/json' };
  if (customKey) {
    headers['x-gemini-api-key'] = customKey;
  }

  const res = await fetch(`${API_BASE}/generate`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ task, profile, weather, language, message, simulateSevere })
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(cleanErrorMessage(err.details || err.error));
  }
  return res.json();
}



export async function getReports(lat, lng, radius) {
  const params = new URLSearchParams();
  if (lat) params.set('lat', lat);
  if (lng) params.set('lng', lng);
  if (radius) params.set('radius', radius);
  const res = await fetch(`${API_BASE}/reports?${params}`);
  if (!res.ok) throw new Error(`Reports API error: ${res.status}`);
  return res.json();
}

export async function addReport({ lat, lng, description, severity }) {
  const res = await fetch(`${API_BASE}/reports`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ lat, lng, description, severity })
  });
  if (!res.ok) throw new Error(`Report submit error: ${res.status}`);
  return res.json();
}

// LocalStorage helpers for profile persistence
export function saveProfile(profile) {
  localStorage.setItem('varshasetu_profile', JSON.stringify(profile));
}

export function loadProfile() {
  try {
    const saved = localStorage.getItem('varshasetu_profile');
    return saved ? JSON.parse(saved) : null;
  } catch {
    return null;
  }
}

export function saveCheckedItems(items) {
  localStorage.setItem('varshasetu_checked', JSON.stringify(items));
}

export function loadCheckedItems() {
  try {
    const saved = localStorage.getItem('varshasetu_checked');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}
