'use client';
import { useState } from 'react';
import { key, fmt, diffDays, todayKey } from '@/lib/dates';

const LONG = (y, m) => new Date(y, m, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

function Month({ y, m, sel, savedTrips, onPick }) {
  const today = todayKey();
  const lead = new Date(y, m, 1).getDay(), dim = new Date(y, m + 1, 0).getDate();
  const booked = k => savedTrips.some(t => t.start_date && k >= t.start_date && k <= t.end_date);
  const days = [];
  for (let d = 1; d <= dim; d++) {
    const k = key(y, m, d), c = ['day'];
    if (k === today) c.push('today');
    if (booked(k)) c.push('booked');
    if (sel.start === k) c.push('start');
    if (sel.end === k) c.push('end');
    if (sel.start && sel.end && k > sel.start && k < sel.end) c.push('mid');
    days.push(<button key={k} type="button" className={c.join(' ')} disabled={k < today} aria-label={fmt(k)} onClick={() => onPick(k)}>{d}</button>);
  }
  return (
    <div className="month">
      <h4>{LONG(y, m)}</h4>
      <div className="grid7">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="wd">{d}</span>)}
        {Array.from({ length: lead }, (_, i) => <span key={'b' + i} />)}
        {days}
      </div>
    </div>
  );
}

export default function Calendar({ sel, setSel, savedTrips }) {
  const now = new Date();
  const [view, setView] = useState({ y: now.getFullYear(), m: now.getMonth() });
  const [warn, setWarn] = useState('');
  const next = { y: view.m === 11 ? view.y + 1 : view.y, m: (view.m + 1) % 12 };
  const atStart = view.y === now.getFullYear() && view.m === now.getMonth();
  const shift = n => { const d = new Date(view.y, view.m + n, 1); setView({ y: d.getFullYear(), m: d.getMonth() }); };

  function pick(k) {
    setWarn('');
    if (!sel.start || sel.end || k < sel.start) setSel({ start: k, end: null });
    else if (diffDays(sel.start, k) >= 60) setWarn('Trips can be up to 60 days long. Pick an earlier last day.');
    else setSel({ ...sel, end: k });
  }

  const { start, end } = sel;
  const summary = warn || (!start ? 'Tap your first day, then your last day.'
    : !end ? `${fmt(start)} · now pick your last day (tap the same day for a one-day trip)`
    : `${fmt(start, false)}${start === end ? '' : ' – ' + fmt(end)} · ${diffDays(start, end) + 1} ${diffDays(start, end) ? 'days' : 'day'}`);

  return (
    <>
      <div className="cal" id="cal">
        <div className="cal-head">
          <button type="button" aria-label="Previous month" disabled={atStart} onClick={() => shift(-1)}>‹</button>
          <b>{LONG(view.y, view.m)}</b>
          <button type="button" aria-label="Next month" onClick={() => shift(1)}>›</button>
        </div>
        <div className="cal-months">
          <Month {...view} sel={sel} savedTrips={savedTrips} onPick={pick} />
          <Month {...next} sel={sel} savedTrips={savedTrips} onPick={pick} />
        </div>
      </div>
      <p className="date-summary" aria-live="polite">{summary}</p>
    </>
  );
}
