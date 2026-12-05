import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function createGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function withRetry<T>(fn: () => Promise<T>, maxAttempts = 2): Promise<T> {
  let lastErr: unknown;
  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    try {
      return await fn();
    } catch (err) {
      lastErr = err;
      const msg = err instanceof Error ? err.message : String(err);
      const isTransient = msg.includes('429') || msg.includes('503') || msg.includes('ECONNRESET');
      if (!isTransient || attempt === maxAttempts) {
        throw err;
      }
      await new Promise((r) => setTimeout(r, 600 * attempt));
    }
  }
  throw lastErr;
}

function getClientErrorStatus(err: unknown): { status: number; message: string } {
  const raw = err instanceof Error ? err.message : String(err);
  if (raw.includes('PERMISSION_DENIED') || raw.includes('403') || raw.includes('API_KEY_INVALID')) {
    return {
      status: 403,
      message: 'Gemini API key is missing or invalid. Please check your key in Settings > Secrets.',
    };
  }
  if (raw.includes('RESOURCE_EXHAUSTED') || raw.includes('429')) {
    return {
      status: 429,
      message: 'AI rate limit reached right now. You can use the Offline Field Atlas immediately or retry in a moment.',
    };
  }
  if (raw.includes('NOT_FOUND') || raw.includes('404')) {
    return {
      status: 502,
      message: 'Requested AI model could not be reached. Please try again.',
    };
  }
  return {
    status: 500,
    message: raw || 'Unable to complete AI analysis right now.',
  };
}

interface DiagnoseBody {
  cropName?: string;
  district?: string;
  growthStage?: string;
  plotSizeValue?: number;
  plotUnitLabel?: string;
  acresEquivalent?: number;
  symptoms?: string[];
  notes?: string;
  imageBase64?: string;
  imageMimeType?: string;
}

interface IrrigationBody {
  cropName?: string;
  district?: string;
  growthStage?: string;
  soilCondition?: string;
  daysSinceRain?: number;
  plotSizeValue?: number;
  plotUnitLabel?: string;
  acresEquivalent?: number;
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.get('/api/health', (_req, res) => {
    const ai = createGeminiClient();
    res.json({
      ok: true,
      aiConfigured: Boolean(ai),
      timestamp: new Date().toISOString(),
    });
  });

  app.post('/api/diagnose', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Use the Offline Field Atlas or configure GEMINI_API_KEY in Settings > Secrets.',
      });
      return;
    }

    const body = (req.body || {}) as DiagnoseBody;
    const cropName = String(body.cropName || '').trim();
    const district = String(body.district || 'Patna').trim();
    const growthStage = String(body.growthStage || 'Vegetative').trim();
    const plotSizeValue = Number(body.plotSizeValue) || 10;
    const plotUnitLabel = String(body.plotUnitLabel || 'Katha').trim();
    const acresEquivalent = Number(body.acresEquivalent) || 0.31;
    const symptoms = Array.isArray(body.symptoms) ? body.symptoms.map(String) : [];
    const notes = String(body.notes || '').trim();

    if (!cropName) {
      res.status(400).json({ error: 'Please select a crop before running diagnosis.' });
      return;
    }

    if (symptoms.length === 0 && !notes && !body.imageBase64) {
      res.status(400).json({ error: 'Add a crop photo, select at least one symptom, or describe what you see in the field.' });
      return;
    }

    const promptText = [
      `Farmer Location: ${district} district, Bihar, India.`,
      `Crop: ${cropName} | Growth Stage: ${growthStage}.`,
      `Plot Size: ${plotSizeValue} ${plotUnitLabel} (approx ${acresEquivalent.toFixed(3)} acres).`,
      symptoms.length > 0 ? `Observed Symptoms: ${symptoms.join('; ')}.` : '',
      notes ? `Farmer Field Notes: ${notes}` : '',
      body.imageBase64
        ? 'An image of the affected plant/leaf is attached. Inspect visual lesions, discoloration, pests, or nutrient deficiency carefully.'
        : 'No image attached; diagnose based on the Bihar crop, stage, and reported symptoms.',
      'Calculate spray water volume and exact chemical/organic product quantity specifically scaled for this exact plot size in Bihar.',
      'Recommend inputs commonly available at Bihar Krishi Kendra / local agro-dealers, and give a clear organic/zero-cost cultural option first.',
    ]
      .filter(Boolean)
      .join('\n');

    const parts: Array<{ text: string } | { inlineData: { mimeType: string; data: string } }> = [];
    if (body.imageBase64 && body.imageMimeType) {
      const cleaned = body.imageBase64.replace(/^data:[^;]+;base64,/, '');
      parts.push({
        inlineData: {
          mimeType: body.imageMimeType,
          data: cleaned,
        },
      });
    }
    parts.push({ text: promptText });

    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: { parts },
          config: {
            systemInstruction:
              'You are an experienced Bihar agricultural extension scientist advising smallholders in plain, clear English. Be accurate, practical, frugal, and safety-conscious. Never recommend banned pesticides. Scale all spray water liters, product dosages, and INR cost estimates accurately to the farmer plot acreage provided.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                conditionName: {
                  type: Type.STRING,
                  description: 'Most likely disease, pest, or nutrient issue name.',
                },
                severity: {
                  type: Type.STRING,
                  description: 'One of: Low, Moderate, High, Critical',
                },
                confidenceNote: {
                  type: Type.STRING,
                  description: 'Short note on diagnostic certainty and what else to check on the leaf/stem.',
                },
                summary: {
                  type: Type.STRING,
                  description: '2-3 crisp sentences explaining what is happening and why.',
                },
                immediateSteps48h: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3 to 4 actionable field steps for the next 48 hours, starting with low/zero-cost actions.',
                },
                recommendedInput: {
                  type: Type.OBJECT,
                  properties: {
                    name: { type: Type.STRING, description: 'Generic active ingredient + common Indian formulation.' },
                    dosePerLiter: { type: Type.STRING, description: 'Mixing rate per liter of water.' },
                    waterVolumeForPlot: { type: Type.STRING, description: 'Total spray water liters or 15L knapsack tanks for this plot.' },
                    totalQuantityForPlot: { type: Type.STRING, description: 'Exact grams/ml needed for this plot size.' },
                    estimatedCostInr: { type: Type.NUMBER, description: 'Realistic estimated input cost in INR for this plot.' },
                    organicAlternative: { type: Type.STRING, description: 'Low-cost organic or bio-control alternative.' },
                  },
                },
                economicCheck: {
                  type: Type.STRING,
                  description: '1-2 sentences comparing treatment cost in INR against potential harvest saved on this plot.',
                },
                preventionNextSeason: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '2-3 short prevention tips for the rest of the season or next sowing.',
                },
                whenToVisitKrishiKendra: {
                  type: Type.STRING,
                  description: 'Clear trigger condition for taking a sample to the block Krishi Vigyan Kendra (KVK).',
                },
              },
            },
          },
        }),
      );

      const text = (response.text ?? '{}').trim();
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (err) {
      const mapped = getClientErrorStatus(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  app.post('/api/irrigation-plan', async (req, res) => {
    const ai = createGeminiClient();
    if (!ai) {
      res.status(503).json({
        error: 'Gemini API key is not configured on the server. Offline irrigation guidance remains available.',
      });
      return;
    }

    const body = (req.body || {}) as IrrigationBody;
    const cropName = String(body.cropName || '').trim();
    const district = String(body.district || 'Patna').trim();
    const growthStage = String(body.growthStage || 'Vegetative').trim();
    const soilCondition = String(body.soilCondition || 'Moist below 3 cm').trim();
    const daysSinceRain = Number(body.daysSinceRain) || 7;
    const plotSizeValue = Number(body.plotSizeValue) || 10;
    const plotUnitLabel = String(body.plotUnitLabel || 'Katha').trim();
    const acresEquivalent = Number(body.acresEquivalent) || 0.31;

    if (!cropName) {
      res.status(400).json({ error: 'Crop name is required.' });
      return;
    }

    const prompt = [
      `District: ${district}, Bihar.`,
      `Crop: ${cropName} | Stage: ${growthStage}.`,
      `Plot: ${plotSizeValue} ${plotUnitLabel} (${acresEquivalent.toFixed(3)} acres).`,
      `Soil Condition Reported: ${soilCondition}.`,
      `Days since last rain or irrigation: ${daysSinceRain} days.`,
      'Provide a concise 7-day irrigation, pump-cost saving, and safe spray timing plan tailored to Bihar soils and climate.',
    ].join('\n');

    try {
      const response = await withRetry(() =>
        ai.models.generateContent({
          model: 'gemini-4-hydrogen',
          contents: prompt,
          config: {
            systemInstruction:
              'You are a Bihar irrigation and crop-care agronomist. Help farmers avoid wasting diesel pump water while protecting critical crop stages like wheat CRI or paddy panicle initiation. Keep every field concise and practical.',
            thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                irrigateToday: { type: Type.BOOLEAN },
                urgencyLabel: {
                  type: Type.STRING,
                  description: 'Short plain label like "Irrigate within 24 hours" or "Hold off 3-4 days".',
                },
                waterDepthAdvice: {
                  type: Type.STRING,
                  description: 'Recommended irrigation depth/method (e.g. light 4 cm furrow, skip flood).',
                },
                bestSprayWindow: {
                  type: Type.STRING,
                  description: 'Best time of day for any foliar spray or Urea top-dressing.',
                },
                sevenDayChecklist: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: '3-4 concise action bullets for the next 7 days.',
                },
                costSavingTip: {
                  type: Type.STRING,
                  description: 'Concrete diesel/fertilizer saving tip for this stage.',
                },
              },
            },
          },
        }),
      );

      const text = (response.text ?? '{}').trim();
      const parsed = JSON.parse(text);
      res.json(parsed);
    } catch (err) {
      const mapped = getClientErrorStatus(err);
      res.status(mapped.status).json({ error: mapped.message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FasalMitra Bihar server running at http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
