import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { generateLocalFallback } from '../utils/mockGenerator.js';

const router = express.Router();

function getSystemPrompt(task, language) {
  const langName = {
    en: 'English', hi: 'Hindi', kn: 'Kannada', ta: 'Tamil',
    te: 'Telugu', bn: 'Bengali', mr: 'Marathi'
  }[language] || 'English';

  const base = `You are VarshaSetu, an expert monsoon preparedness AI assistant for Indian households. Always respond in ${langName}. You MUST return valid JSON only — no markdown, no code blocks, no extra text.`;

  const taskPrompts = {
    checklist: `${base}
Return a JSON object with this schema:
{
  "title": "string — checklist title",
  "items": [{ "id": "string", "text": "string — actionable checklist item", "category": "string — e.g. 'water', 'documents', 'medical', 'food', 'shelter'" }]
}
Generate a personalized emergency preparedness checklist based on the user's household profile and current weather conditions. Include 10-15 items. Prioritize items by urgency given the weather risk level.`,

    tips: `${base}
Return a JSON object with this schema:
{
  "title": "string",
  "tips": [{ "id": "string", "title": "string", "description": "string — 2-3 sentences", "priority": "high|medium|low" }]
}
Generate home readiness tips personalized to the dwelling type, floor level, and household composition. Include go-bag recommendations.`,

    travel_advisory: `${base}
Return a JSON object with this schema:
{
  "riskLevel": "safe|caution|avoid",
  "summary": "string — 2-3 sentence overview",
  "recommendations": [{ "id": "string", "text": "string" }],
  "alternativeRoutes": "string — optional suggestions"
}
Generate a travel advisory based on current weather conditions and the user's location.`,

    alert: `${base}
Return a JSON object with this schema:
{
  "severity": "info|warning|critical",
  "title": "string — short alert headline",
  "message": "string — detailed alert message (3-5 sentences)",
  "actions": [{ "id": "string", "text": "string — immediate action to take" }]
}
Generate a weather alert notification based on the severe weather conditions provided.`,

    chat: `${base}
Return a JSON object with this schema:
{
  "response": "string — helpful answer to the user's question (3-8 sentences)"
}
Answer the user's monsoon-related question with practical, actionable guidance. Reference their household profile for personalized advice.`,

    recovery_guidance: `${base}
Return a JSON object with this schema:
{
  "title": "string",
  "phases": [{ "id": "string", "name": "string", "duration": "string", "tasks": [{ "id": "string", "text": "string", "priority": "high|medium|low" }] }],
  "healthWarnings": [{ "id": "string", "disease": "string", "prevention": "string" }]
}
Generate post-flood recovery guidance personalized to the household. Include disease prevention, water safety, structural checks, and mental health.`,

    sos_message: `${base}
Return a JSON object with this schema:
{
  "message": "string — ready-to-send emergency message with location, household size, needs",
  "shortMessage": "string — SMS-friendly version under 160 chars"
}
Generate an SOS message incorporating the user's location, household composition, and current emergency conditions.`,

    damage_report: `${base}
Return a JSON object with this schema:
{
  "title": "string",
  "sections": [{ "id": "string", "category": "string", "questions": ["string"] }],
  "template": "string — pre-filled narrative template the user can edit"
}
Generate a damage assessment report template personalized to the user's dwelling type and household.`,

    weather_summary: `${base}
Return a JSON object with this schema:
{
  "headline": "string — one-line plain-language weather summary",
  "detail": "string — 3-5 sentence detailed analysis including rainfall forecast",
  "riskLevel": "safe|watch|warning|severe",
  "advice": "string — what the household should do right now"
}
Generate a plain-language weather summary from the raw weather data provided. Make it understandable for non-technical users.`
  };

  return taskPrompts[task] || taskPrompts.chat;
}

// POST /api/generate
router.post('/', async (req, res) => {
  const { task, profile, weather, language = 'en', message, simulateSevere } = req.body;

  if (!task) {
    return res.status(400).json({ error: 'task is required' });
  }

  // Support client-supplied custom API key header as well as server key
  const apiKey = req.headers['x-gemini-api-key'] || process.env.GEMINI_API_KEY;

  const lat = profile?.location?.[0] ?? 0;
  const lng = profile?.location?.[1] ?? 0;
  const coordsString = `${lat.toFixed(4)}°N, ${lng.toFixed(4)}°E`;

  if (!apiKey) {
    console.warn(`No GEMINI_API_KEY set. Falling back to local offline mock data for task: ${task}`);
    const localData = generateLocalFallback(task, profile, weather, coordsString);
    return res.json({ task, language, data: localData, isFallback: true });
  }

  try {
    const modelsToTry = ['gemini-3.1-flash-lite', 'gemini-3-flash-preview', 'gemini-2.0-flash'];
    let lastError = null;
    let parsed = null;
    let successModel = '';

    for (const modelName of modelsToTry) {

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const model = genAI.getGenerativeModel({ model: modelName });

      const systemPrompt = getSystemPrompt(task, language);

      let userContent = '';

      if (profile) {
        userContent += `\n\nHousehold Profile:\n${JSON.stringify(profile, null, 2)}`;
      }

      if (weather) {
        let weatherData = weather;
        if (simulateSevere) {
          weatherData = {
            ...weather,
            current: {
              ...(weather.current || {}),
              rain: 45,
              precipitation: 60,
              wind_speed_10m: 70,
              weather_code: 95
            },
            riskLevel: 'severe'
          };
        }
        userContent += `\n\nCurrent Weather Data:\n${JSON.stringify(weatherData, null, 2)}`;
      }

      if (message) {
        userContent += `\n\nUser Message: ${message}`;
      }

      if (!userContent.trim()) {
        userContent = `Generate ${task} content for a general household in a monsoon-prone area of India.`;
      }

      const result = await model.generateContent({
        contents: [{ role: 'user', parts: [{ text: userContent }] }],
        systemInstruction: { parts: [{ text: systemPrompt }] },
        generationConfig: {
          temperature: 0.7,
          topP: 0.9,
          maxOutputTokens: 2048,
          responseMimeType: 'application/json'
        }
      });

      const responseText = result.response.text();

      try {
        parsed = JSON.parse(responseText);
      } catch {
        const jsonMatch = responseText.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          parsed = JSON.parse(jsonMatch[0]);
        } else {
          throw new Error('Gemini did not return valid JSON');
        }
      }

      successModel = modelName;
      break; // Successfully got response, exit model retry loop
    } catch (error) {
      console.warn(`Model ${modelName} failed for task "${task}". Trying next model. Details: ${error.message}`);
      lastError = error;
    }
  }

  if (parsed) {
    res.json({ task, language, data: parsed, isFallback: false, model: successModel });
  } else {
    // If all models failed, throw the last error to activate local mock data fallback
    throw lastError || new Error('All Gemini models failed');
  }
} catch (error) {

    console.error(`Gemini API error for task "${task}". Falling back to smart mock data. Details:`, error.message);
    
    // Graceful fallback to smart mock data instead of crashing/failing
    try {
      const localData = generateLocalFallback(task, profile, weather, coordsString);
      res.json({ task, language, data: localData, isFallback: true });
    } catch (fallbackError) {
      console.error('Fallback generation error:', fallbackError.message);
      res.status(502).json({ error: 'Failed to generate content', details: error.message });
    }
  }
});

export default router;

