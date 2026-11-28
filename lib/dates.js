export const pad = n => String(n).padStart(2, '0');
export const key = (y, m, d) => `${y}-${pad(m + 1)}-${pad(d)}`;
export const parse = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
export const fmt = (k, year = true) => parse(k).toLocaleDateString('en-US', { month: 'short', day: 'numeric', ...(year ? { year: 'numeric' } : {}) });
export const diffDays = (a, b) => Math.round((parse(b) - parse(a)) / 864e5);
export const todayKey = () => { const n = new Date(); return key(n.getFullYear(), n.getMonth(), n.getDate()); };

export const rangeText = t =>
  t.start_date ? (t.start_date === t.end_date ? fmt(t.start_date) : `${fmt(t.start_date, false)} – ${fmt(t.end_date)}`) : `${t.days} days`;

export function countdown(t) {
  if (!t.start_date) return '';
  const today = todayKey();
  if (today > t.end_date) return 'Past trip';
  if (today >= t.start_date) return 'Happening now';
  const n = diffDays(today, t.start_date);
  return n === 1 ? 'Tomorrow' : `In ${n} days`;
}
