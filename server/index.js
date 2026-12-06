import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;
const MODEL = 'gemini-3.5-flash-lite';

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    geminiConfigured: Boolean(apiKey),
    timestamp: new Date().toISOString(),
  });
});

app.post('/api/audit-menu', async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const { eventType, cuisine, generalGuests, knownGuests, portionSummary, menuItems } = req.body;

    const prompt = `You are FeastFlow Zero-Waste AI, an expert culinary portion-calibration and food-waste elimination advisor.
Event Type: ${eventType}
Cuisine Style: ${cuisine}
General Guests: ${JSON.stringify(generalGuests)}
Known Individual Guests (with exact dietary restrictions & appetites): ${JSON.stringify(knownGuests)}
Calculated Portion Equivalents: ${JSON.stringify(portionSummary)}
User's Planned Menu & Quantities: ${JSON.stringify(menuItems)}

Task:
1. Audit every dish in the user's menu. Recommend the exact right-sized numeric quantity (in the same unit) to achieve ZERO food waste while keeping everyone satisfied.
2. Respect individual dietary restrictions (e.g., if a guest skips sweets, reduce dessert quantity; if guests are vegetarian, reduce non-veg mains).
3. Classify each dish's wasteRisk as "High", "Medium", or "Low" based on spoilage/reheating.
4. Provide an Organize & Serve plan (buffet order, staggered 50/50 replenishment, plate/scoop sizing, keep-separate items) and a Leftover Recovery plan (take-home setup, safe storage, next-day remixes, surplus sharing).
5. Include per-person dietary adjustments explaining how known guests changed the math.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            dietaryAdjustments: { type: Type.ARRAY, items: { type: Type.STRING } },
            auditedItems: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  recommendedQty: { type: Type.NUMBER },
                  wasteRisk: { type: Type.STRING },
                  reason: { type: Type.STRING },
                },
                required: ['id', 'name', 'recommendedQty', 'wasteRisk', 'reason'],
              },
            },
            organizeAndServe: {
              type: Type.OBJECT,
              properties: {
                buffetOrder: { type: Type.ARRAY, items: { type: Type.STRING } },
                replenishmentTip: { type: Type.STRING },
                plateAndScoopTip: { type: Type.STRING },
                keepSeparate: { type: Type.ARRAY, items: { type: Type.STRING } },
              },
              required: ['buffetOrder', 'replenishmentTip', 'plateAndScoopTip', 'keepSeparate'],
            },
            leftoverRecovery: {
              type: Type.OBJECT,
              properties: {
                takeHomeTip: { type: Type.STRING },
                storageRules: { type: Type.ARRAY, items: { type: Type.STRING } },
                nextDayRemixes: { type: Type.ARRAY, items: { type: Type.STRING } },
                surplusSharingTip: { type: Type.STRING },
              },
              required: ['takeHomeTip', 'storageRules', 'nextDayRemixes', 'surplusSharingTip'],
            },
          },
          required: ['summary', 'dietaryAdjustments', 'auditedItems', 'organizeAndServe', 'leftoverRecovery'],
        },
      },
    });

    res.json(JSON.parse(response.text));
  } catch (err) {
    console.error('Audit error:', err);
    res.status(500).json({ error: err.message || 'Failed to audit menu with Gemini.' });
  }
});

app.post('/api/suggest-menu', async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const { eventType, cuisine, portionSummary, knownGuests } = req.body;

    const prompt = `Create a zero-waste ${cuisine} menu for a ${eventType}.
Portion Equivalents: ${JSON.stringify(portionSummary)}
Known Guests: ${JSON.stringify(knownGuests)}
Return 5 to 7 authentic dishes with exact zero-waste quantities, units (e.g., "lbs", "pieces", "trays", "quarts"), category ("Main (Non-Veg)", "Main (Veg)", "Side / Rice / Bread", "Appetizer", "Dessert / Sweet", "Drink"), and wasteRisk ("High", "Medium", "Low").`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            planTitle: { type: Type.STRING },
            items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  category: { type: Type.STRING },
                  quantity: { type: Type.NUMBER },
                  unit: { type: Type.STRING },
                  wasteRisk: { type: Type.STRING },
                },
                required: ['name', 'category', 'quantity', 'unit', 'wasteRisk'],
              },
            },
          },
          required: ['planTitle', 'items'],
        },
      },
    });

    res.json(JSON.parse(response.text));
  } catch (err) {
    console.error('Suggest error:', err);
    res.status(500).json({ error: err.message || 'Failed to suggest menu with Gemini.' });
  }
});

app.post('/api/audit-groceries', async (req, res) => {
  if (!ai) {
    return res.status(500).json({ error: 'GEMINI_API_KEY is not configured on the server.' });
  }

  try {
    const { household, tripDays, mealsEatingOut, cookingStyle, pantryItems, groceryCart } = req.body;

    const prompt = `You are FeastFlow's AI Groceries Waste Reducer. Your mission is to stop households from overbuying groceries that spoil before being eaten.
Household: ${household.adults} adults, ${household.kids} kids
Days until next grocery trip: ${tripDays} days
Planned meals eating out / takeout during this period: ${mealsEatingOut} meals
Preferred Cooking Style / Cuisine: ${cookingStyle}
Already in Fridge / Pantry (USE FIRST): ${pantryItems || 'None listed'}
User's Planned Grocery Cart: ${JSON.stringify(groceryCart)}

Task:
1. Audit EVERY item in the planned grocery cart. Be ruthless against overbuying perishables (fresh herbs, greens, berries, tomatoes, milk, bread, bulk packs) that will spoil within ${tripDays} days—especially accounting for ${mealsEatingOut} meals eaten out and items already in the fridge/pantry.
2. For each item, set verdict to one of: "Cut Quantity", "Skip — Already Have", "Swap to Frozen/Smaller Pack", or "Keep as Planned".
3. Provide the exact numeric recommendedQty (0 if skipping) in the same unit, realistic shelfLifeDays, wasteRisk ("High", "Medium", "Low"), concise reason, and a practical storageTip to maximize freshness.
4. Flag any Bulk-Buy Traps in bulkTrapAlerts.
5. Suggest 2 to 3 quick pantryFirstMeals that use up the existing fridge/pantry items before they spoil.
6. Give 3 concise smartShoppingRules to prevent impulse buying on this trip.`;

    const response = await ai.models.generateContent({
      model: MODEL,
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            summary: { type: Type.STRING },
            auditedGroceries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  id: { type: Type.STRING },
                  name: { type: Type.STRING },
                  verdict: { type: Type.STRING },
                  recommendedQty: { type: Type.NUMBER },
                  wasteRisk: { type: Type.STRING },
                  shelfLifeDays: { type: Type.NUMBER },
                  reason: { type: Type.STRING },
                  storageTip: { type: Type.STRING },
                },
                required: ['id', 'name', 'verdict', 'recommendedQty', 'wasteRisk', 'shelfLifeDays', 'reason', 'storageTip'],
              },
            },
            bulkTrapAlerts: { type: Type.ARRAY, items: { type: Type.STRING } },
            pantryFirstMeals: { type: Type.ARRAY, items: { type: Type.STRING } },
            smartShoppingRules: { type: Type.ARRAY, items: { type: Type.STRING } },
          },
          required: ['summary', 'auditedGroceries', 'bulkTrapAlerts', 'pantryFirstMeals', 'smartShoppingRules'],
        },
      },
    });

    res.json(JSON.parse(response.text));
  } catch (err) {
    console.error('Grocery audit error:', err);
    res.status(500).json({ error: err.message || 'Failed to audit grocery cart with Gemini.' });
  }
});

// Serve built Vite frontend in production
const distPath = path.join(__dirname, '..', 'dist');
app.use(express.static(distPath));
app.get('*', (req, res) => {
  res.sendFile(path.join(distPath, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`FeastFlow Zero-Waste AI running on port ${PORT}`);
});
