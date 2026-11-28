'use client';
import { useCallback, useEffect, useState } from 'react';
import { createClient } from '@/lib/supabase/client';
import { todayKey } from '@/lib/dates';
import AuthPanel from '@/components/AuthPanel';
import Planner from '@/components/Planner';
import Checklist from '@/components/Checklist';
import TripList from '@/components/TripList';

const THEMES = [['sunset', '#FF6B2C', 'Sunset'], ['bubblegum', '#FF8AD1', 'Bubblegum'], ['grape', '#7C4DFF', 'Grape'], ['mint', '#38D9A0', 'Mint'], ['night', '#0E0E10', 'Night (dark)']];
const scrollToList = () => setTimeout(() => document.getElementById('listSheet')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);

export default function Home() {
  const [supabase] = useState(() => createClient());
  const [user, setUser] = useState(undefined); // undefined = still checking, null = logged out
  const [savedTrips, setSavedTrips] = useState([]);
  const [trip, setTrip] = useState(null);
  const [items, setItems] = useState([]);
  const [theme, setThemeState] = useState('sunset');

  /* ---------- theme ---------- */
  useEffect(() => { setThemeState(document.documentElement.dataset.theme || 'sunset'); }, []);
  function setTheme(t) {
    document.documentElement.dataset.theme = t;
    try { localStorage.setItem('packit-theme', t); } catch {}
    setThemeState(t);
  }

  /* ---------- auth ---------- */
  useEffect(() => {
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));
    const { data } = supabase.auth.onAuthStateChange((_e, session) => setUser(session?.user ?? null));
    return () => data.subscription.unsubscribe();
  }, [supabase]);

  /* ---------- trips (soonest first) ---------- */
  const loadTrips = useCallback(async () => {
    const { data: list, error } = await supabase.from('trips').select('*');
    if (error) return;
    const today = todayKey();
    const upcoming = list.filter(t => t.start_date && t.end_date >= today).sort((a, b) => a.start_date.localeCompare(b.start_date));
    const undated = list.filter(t => !t.start_date);
    const past = list.filter(t => t.start_date && t.end_date < today).sort((a, b) => b.start_date.localeCompare(a.start_date));
    setSavedTrips([...upcoming, ...undated, ...past]);
  }, [supabase]);

  const userId = user?.id;
  useEffect(() => {
    if (userId) loadTrips();
    else { setSavedTrips([]); setTrip(null); setItems([]); }
  }, [userId, loadTrips]);

  /* ---------- actions ---------- */
  async function generate(payload) {
    const r = await fetch('/api/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    let j;
    try { j = await r.json(); } catch { throw new Error('Invalid server response. Please try again.'); }
    if (!r.ok) throw new Error(j.error || 'Request failed');
    setTrip(j.trip); setItems(j.items); loadTrips(); scrollToList();
  }

  async function openTrip(id) {
    const [{ data: t }, { data: its }] = await Promise.all([
      supabase.from('trips').select('*').eq('id', id).single(),
      supabase.from('items').select('*').eq('trip_id', id).order('seq'),
    ]);
    if (t) { setTrip(t); setItems(its || []); scrollToList(); }
  }

  async function deleteTrip(id) {
    await supabase.from('trips').delete().eq('id', id);
    if (trip?.id === id) setTrip(null);
    loadTrips();
  }

  async function toggle(item, packed) {
    setItems(list => list.map(i => (i.id === item.id ? { ...i, packed } : i)));
    await supabase.from('items').update({ packed }).eq('id', item.id);
  }

  async function remove(item) {
    setItems(list => list.filter(i => i.id !== item.id));
    await supabase.from('items').delete().eq('id', item.id);
  }

  async function addItem(name) {
    const { data, error } = await supabase.from('items')
      .insert({ trip_id: trip.id, user_id: user.id, name: name.slice(0, 190), category: 'Other' }).select().single();
    if (error) throw new Error(error.message);
    setItems(list => [...list, data]);
  }

  async function resetPacked() {
    setItems(list => list.map(i => ({ ...i, packed: false })));
    await supabase.from('items').update({ packed: false }).eq('trip_id', trip.id);
  }

  /* ---------- render ---------- */
  return (
    <main className="wrap">
      <header className="top">
        <div className="logo">Packit ✈️</div>
        <div className="right">
          <div className="themes" role="group" aria-label="Color theme">
            {THEMES.map(([id, c, label]) => (
              <button key={id} type="button" style={{ '--c': c }} aria-label={label + ' theme'} title={label} aria-pressed={theme === id} onClick={() => setTheme(id)} />
            ))}
          </div>
          {user && (
            <div className="who"><span>{user.email}</span><button className="btn-line sm" onClick={() => supabase.auth.signOut()}>Log out</button></div>
          )}
        </div>
      </header>

      {user === null && <AuthPanel supabase={supabase} />}

      {user && (
        <div id="app">
          <Planner savedTrips={savedTrips} onGenerate={generate} />
          {trip && <Checklist trip={trip} items={items} onToggle={toggle} onRemove={remove} onAdd={addItem} onReset={resetPacked} />}
          <TripList trips={savedTrips} onOpen={openTrip} onDelete={deleteTrip} />
        </div>
      )}
    </main>
  );
}
