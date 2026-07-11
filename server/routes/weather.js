import express from 'express';

const router = express.Router();

// GET /api/weather?lat=...&lng=...
router.get('/', async (req, res) => {
  const { lat, lng } = req.query;

  if (!lat || !lng) {
    return res.status(400).json({ error: 'lat and lng query parameters are required' });
  }

  try {
    const params = new URLSearchParams({
      latitude: lat,
      longitude: lng,
      current: 'temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_direction_10m',
      hourly: 'temperature_2m,precipitation_probability,precipitation,rain,weather_code,wind_speed_10m',
      daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum,rain_sum,precipitation_probability_max,wind_speed_10m_max',
      timezone: 'auto',
      forecast_days: '3'
    });

    const url = `https://api.open-meteo.com/v1/forecast?${params}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Open-Meteo API returned ${response.status}`);
    }

    const data = await response.json();

    // Compute risk level based on current conditions
    const current = data.current;
    const riskLevel = computeRiskLevel(current);

    res.json({
      ...data,
      riskLevel
    });
  } catch (error) {
    console.error('Weather API error:', error.message);
    res.status(502).json({ error: 'Failed to fetch weather data', details: error.message });
  }
});

function computeRiskLevel(current) {
  if (!current) return 'unknown';

  const rain = current.rain ?? 0;         // mm
  const wind = current.wind_speed_10m ?? 0; // km/h
  const precip = current.precipitation ?? 0;

  if (rain > 30 || precip > 50 || wind > 60) return 'severe';
  if (rain > 15 || precip > 25 || wind > 40) return 'warning';
  if (rain > 5 || precip > 10 || wind > 25)  return 'watch';
  return 'safe';
}

export default router;
