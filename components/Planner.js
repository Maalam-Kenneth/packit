'use client';
import { useEffect, useState } from 'react';
import Calendar from './Calendar';

const TYPES = [['Leisure', '😎'], ['Business', '💼'], ['Family', '👨‍👩‍👧'], ['Backpacking', '🎒'], ['Beach', '🏖️'], ['Hiking', '🥾'], ['City break', '🏙️']];
const QUICK = [['Swimming', '🏊'], ['Hiking', '🥾'], ['Photography', '📸'], ['Dining out', '🍜'], ['Working remotely', '💻'], ['Island hopping', '🏝️']];
const MSGS = ['Checking the weather for your dates…', 'Picking your outfits…', 'Almost ready…'];

export default function Planner({ savedTrips, onGenerate }) {
  const [destination, setDestination] = useState('');
  const [sel, setSel] = useState({ start: null, end: null });
  const [tripType, setTripType] = useState('Leisure');
  const [activities, setActivities] = useState('');
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (!busy) return;
    setStep(0);
    const t = setInterval(() => setStep(s => Math.min(s + 1, MSGS.length - 1)), 4000);
    return () => clearInterval(t);
  }, [busy]);

  function addActivity(a) {
    if (activities.toLowerCase().includes(a.toLowerCase())) return;
    const cur = activities.trim();
    setActivities(cur ? cur.replace(/[,\s]+$/, '') + ', ' + a : a);
  }

  async function submit(e) {
    e.preventDefault(); setErr('');
    if (!sel.start || !sel.end) {
      setErr('Pick your first and last day on the calendar.');
      document.getElementById('cal')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setBusy(true);
    try { await onGenerate({ destination, start: sel.start, end: sel.end, tripType, activities }); }
    catch (ex) { setErr(ex.message); }
    setBusy(false);
  }

  return (
    <section className="sheet" id="planner">
      <h2>Plan your next trip</h2>
      <form onSubmit={submit}>
        <label>Where to?<input required placeholder="Baguio, Philippines" value={destination} onChange={e => setDestination(e.target.value)} /></label>

        <fieldset className="cal-field">
          <legend>When?</legend>
          <Calendar sel={sel} setSel={setSel} savedTrips={savedTrips} />
          <p className="note">Dots mark days you already have a trip planned.</p>
        </fieldset>

        <fieldset>
          <legend>What’s the vibe?</legend>
          <div className="chips">
            {TYPES.map(([v, icon]) => (
              <label key={v}><input type="radio" name="tripType" value={v} checked={tripType === v} onChange={() => setTripType(v)} /><span>{icon} {v}</span></label>
            ))}
          </div>
        </fieldset>

        <label>What are you up to there?
          <textarea rows={2} placeholder="Hiking, swimming, dinner at a nice restaurant" value={activities} onChange={e => setActivities(e.target.value)} />
        </label>
        <div className="quick">
          {QUICK.map(([a, icon]) => <button key={a} type="button" onClick={() => addActivity(a)}>{icon} {a}</button>)}
        </div>

        <div className="row">
          <button className="btn big" disabled={busy}>
            {busy && <span className="spin" />}<span>{busy ? 'Cooking up your list…' : 'Make my list ✨'}</span>
          </button>
          <span className="note" aria-live="polite">{busy ? MSGS[step] : ''}</span>
        </div>
        <p className="err" role="alert">{err}</p>
      </form>
    </section>
  );
}
