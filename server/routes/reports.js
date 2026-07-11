import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPORTS_FILE = path.join(__dirname, '..', 'data', 'reports.json');

const router = express.Router();

async function readReports() {
  try {
    const data = await fs.readFile(REPORTS_FILE, 'utf-8');
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function writeReports(reports) {
  await fs.writeFile(REPORTS_FILE, JSON.stringify(reports, null, 2), 'utf-8');
}

// GET /api/reports — retrieve all reports
router.get('/', async (req, res) => {
  try {
    const reports = await readReports();
    const { lat, lng, radius } = req.query;

    if (lat && lng && radius) {
      // Filter by radius (km)
      const filtered = reports.filter(r => {
        const dist = haversine(parseFloat(lat), parseFloat(lng), r.lat, r.lng);
        return dist <= parseFloat(radius);
      });
      return res.json(filtered);
    }

    res.json(reports);
  } catch (error) {
    console.error('Reports read error:', error.message);
    res.status(500).json({ error: 'Failed to read reports' });
  }
});

// POST /api/reports — add a new report
router.post('/', async (req, res) => {
  try {
    const { lat, lng, description, severity = 'moderate' } = req.body;

    if (!lat || !lng || !description) {
      return res.status(400).json({ error: 'lat, lng, and description are required' });
    }

    const reports = await readReports();
    const newReport = {
      id: `report_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      lat: parseFloat(lat),
      lng: parseFloat(lng),
      description,
      severity,
      timestamp: new Date().toISOString()
    };

    reports.push(newReport);
    await writeReports(reports);

    res.status(201).json(newReport);
  } catch (error) {
    console.error('Reports write error:', error.message);
    res.status(500).json({ error: 'Failed to save report' });
  }
});

// DELETE /api/reports/:id
router.delete('/:id', async (req, res) => {
  try {
    const reports = await readReports();
    const filtered = reports.filter(r => r.id !== req.params.id);

    if (filtered.length === reports.length) {
      return res.status(404).json({ error: 'Report not found' });
    }

    await writeReports(filtered);
    res.json({ message: 'Report deleted' });
  } catch (error) {
    console.error('Reports delete error:', error.message);
    res.status(500).json({ error: 'Failed to delete report' });
  }
});

// Haversine formula to compute distance between two lat/lng in km
function haversine(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg) { return deg * Math.PI / 180; }

export default router;
