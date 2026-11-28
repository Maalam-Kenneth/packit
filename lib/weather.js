// Open-Meteo weather lookup (free, no API key). Returns a one-line summary or null.
const addDays = (s, n) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const minusYear = s => { const d = new Date(s + 'T00:00:00Z'); d.setUTCFullYear(d.getUTCFullYear() - 1); return d.toISOString().slice(0, 10); };
const getJson = async (url, ms) => { const r = await fetch(url, { signal: AbortSignal.timeout(ms) }); return r.json(); };

export async function getWeather(dest, start, end, today) {
  try {
    const geo = await getJson(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(dest)}&count=1`, 4000);
    const p = geo.results?.[0];
    if (!p) return null;
    const { latitude: lat, longitude: lon } = p;
    const horizon = addDays(today, 15);
    let url, label, rainKey, rainMin;
    if (start <= horizon) {
      const e1 = end > horizon ? horizon : end;
      url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&timezone=auto&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max&start_date=${start}&end_date=${e1}`;
      label = end > horizon ? 'Forecast (first days of the trip)' : 'Forecast';
      rainKey = 'precipitation_probability_max'; rainMin = 50;
    } else {
      url = `https://archive-api.open-meteo.com/v1/archive?latitude=${lat}&longitude=${lon}&timezone=auto&daily=temperature_2m_max,temperature_2m_min,precipitation_sum&start_date=${minusYear(start)}&end_date=${minusYear(end)}`;
      label = 'Typical weather (same dates last year)';
      rainKey = 'precipitation_sum'; rainMin = 1;
    }
    const d = (await getJson(url, 5000)).daily;
    if (!d?.temperature_2m_max?.length) return null;
    const num = a => (a || []).filter(v => typeof v === 'number');
    const hi = num(d.temperature_2m_max), lo = num(d.temperature_2m_min);
    const rain = num(d[rainKey]).filter(v => v >= rainMin);
    if (!hi.length) return null;
    const avg = a => Math.round(a.reduce((x, y) => x + y, 0) / Math.max(a.length, 1));
    return `${label} for ${p.name}, ${p.country}: highs ~${avg(hi)}°C, lows ~${avg(lo)}°C, rain likely on ${rain.length} of ${hi.length} days`;
  } catch {
    return null;
  }
}
