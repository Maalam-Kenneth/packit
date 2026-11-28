// Google Gemini API (called only from the server, so the key stays secret).
export const CATEGORIES = ['Clothing', 'Documents', 'Toiletries', 'Electronics', 'Health', 'Gear', 'Other'];

const sleep = ms => new Promise(r => setTimeout(r, ms));

async function callModel(model, body) {
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-goog-api-key': process.env.GEMINI_API_KEY },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(12000),
    });
    return { status: r.status, json: r.ok ? await r.json() : null };
  } catch {
    return { status: 0, json: null };
  }
}

export async function generateItems({ dest, when, days, type, acts, weather }) {
  const prompt =
    `You are a travel packing assistant. Create a packing list.\nDestination: ${dest}\nDates: ${when} (${days} days)\nTrip type: ${type}\n` +
    `Planned activities: ${acts || 'none specified'}\nWeather: ${weather}\n` +
    `Rules: scale clothing quantities to trip length, favor weather-appropriate items, include documents, toiletries, electronics, health items, and activity-specific gear. Avoid overpacking. Return at most 30 items. Keep each item name short (include quantity, e.g. "T-shirts x4").\n` +
    `Respond ONLY with JSON: {"items":[{"name":string,"category":"Clothing"|"Documents"|"Toiletries"|"Electronics"|"Health"|"Gear"|"Other"}]}`;
  const body = { contents: [{ parts: [{ text: prompt }] }], generationConfig: { responseMimeType: 'application/json', temperature: 0.4 } };

  const models = [process.env.GEMINI_MODEL || 'gemini-flash-latest'];
  if (process.env.GEMINI_FALLBACK_MODEL) models.push(process.env.GEMINI_FALLBACK_MODEL);

  for (const model of models) {
    for (let i = 0; i < 2; i++) {
      const { status, json } = await callModel(model, body);
      if (status === 200) {
        try {
          const items = JSON.parse(json.candidates[0].content.parts[0].text).items;
          if (Array.isArray(items) && items.length) return items;
        } catch {}
        break; // got a reply but unusable: try next model
      }
      if (status !== 503 && status !== 429 && status !== 0) break;
      await sleep((i + 1) * 1000);
    }
  }
  return null;
}

// Used when the AI is busy so the user is never stuck.
export function fallbackItems(days) {
  const n = Math.min(days, 7);
  const i = (name, category) => ({ name, category });
  return [
    i(`T-shirts x${n}`, 'Clothing'), i(`Underwear x${n}`, 'Clothing'), i(`Socks x${n}`, 'Clothing'),
    i(`Pants or shorts x${Math.ceil(n / 2)}`, 'Clothing'), i('Light jacket', 'Clothing'), i('Comfortable shoes', 'Clothing'),
    i('ID / passport', 'Documents'), i('Tickets and bookings', 'Documents'), i('Wallet and cash', 'Documents'),
    i('Toothbrush and toothpaste', 'Toiletries'), i('Soap and shampoo', 'Toiletries'), i('Sunscreen', 'Toiletries'),
    i('Phone and charger', 'Electronics'), i('Power bank', 'Electronics'),
    i('Personal medicines', 'Health'), i('First aid kit', 'Health'),
    i('Water bottle', 'Gear'), i('Umbrella or raincoat', 'Gear'),
  ];
}
