import { NextResponse } from 'next/server';
import { createClient } from '@/lib/supabase/server';
import { getWeather } from '@/lib/weather';
import { generateItems, fallbackItems, CATEGORIES } from '@/lib/gemini';

export const maxDuration = 60; // Vercel function limit (seconds)

const fail = (error, status) => NextResponse.json({ error }, { status });
const isDate = d => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d) && !isNaN(new Date(d + 'T00:00:00Z'));
const dayNum = d => Math.round(new Date(d + 'T00:00:00Z').getTime() / 86400000);
const fmtDay = (d, opts) => new Date(d + 'T00:00:00Z').toLocaleDateString('en-US', { timeZone: 'UTC', ...opts });

export async function POST(request) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return fail('Please log in.', 401);
  if (!process.env.GEMINI_API_KEY) return fail('Server is missing GEMINI_API_KEY.', 500);

  const body = await request.json().catch(() => ({}));
  const dest = String(body.destination ?? '').trim().slice(0, 120);
  const start = body.start, end = body.end;
  const type = String(body.tripType ?? 'Leisure').trim().slice(0, 40) || 'Leisure';
  const acts = String(body.activities ?? '').trim().slice(0, 500);

  if (!dest) return fail('Enter a destination.', 400);
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Manila' });
  if (!isDate(start) || !isDate(end) || end < start || dayNum(start) < dayNum(today) - 1)
    return fail('Pick your trip dates on the calendar.', 400);
  const days = dayNum(end) - dayNum(start) + 1;
  if (days > 60) return fail('Trips can be up to 60 days long.', 400);

  let weather = await getWeather(dest, start, end, today);
  const when = `${fmtDay(start, { month: 'short', day: 'numeric' })} to ${fmtDay(end, { month: 'short', day: 'numeric', year: 'numeric' })}`;

  let list = await generateItems({
    dest, when, days, type, acts,
    weather: weather || 'unavailable - assume typical seasonal weather for that month',
  });
  if (!list) {
    list = fallbackItems(days);
    weather = `${weather ?? ''} (Basic list shown because the AI was busy.)`.trim();
  }

  const { data: trip, error: tripErr } = await supabase
    .from('trips')
    .insert({ user_id: user.id, destination: dest, days, trip_type: type, activities: acts, weather_summary: weather, start_date: start, end_date: end })
    .select().single();
  if (tripErr) return fail('Could not save the trip: ' + tripErr.message, 500);

  const rows = list.slice(0, 40).map(it => ({
    trip_id: trip.id,
    user_id: user.id,
    name: String(it?.name ?? '').slice(0, 190) || 'Item',
    category: CATEGORIES.includes(it?.category) ? it.category : 'Other',
  }));
  const { data: items, error: itemsErr } = await supabase.from('items').insert(rows).select().order('seq');
  if (itemsErr) {
    await supabase.from('trips').delete().eq('id', trip.id);
    return fail('Could not save the packing list: ' + itemsErr.message, 500);
  }
  return NextResponse.json({ trip, items });
}
