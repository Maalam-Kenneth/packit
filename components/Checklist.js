'use client';
import { useState } from 'react';
import { rangeText } from '@/lib/dates';

const ICONS = { Clothing: '👕', Documents: '🛂', Toiletries: '🧴', Electronics: '🔌', Health: '🩹', Gear: '🎒', Other: '📦' };

export default function Checklist({ trip, items, onToggle, onRemove, onAdd, onReset }) {
  const [name, setName] = useState('');
  const done = items.filter(i => i.packed).length, total = items.length;
  const pct = total ? Math.round(done / total * 100) : 0;
  const cats = [...new Set(items.map(i => i.category))];

  async function add(e) {
    e.preventDefault();
    const n = name.trim(); if (!n) return;
    try { await onAdd(n); setName(''); } catch (err) { alert(err.message); }
  }

  return (
    <section id="listSheet" className="sheet">
      <div className="tag">
        <div className="tag-main">
          <div className="tag-hole" aria-hidden="true" />
          <h2>{trip.destination}</h2>
          <p className="tag-meta">{rangeText(trip)} · {trip.days} {trip.days == 1 ? 'day' : 'days'} · {trip.trip_type || 'Leisure'}</p>
          {trip.weather_summary && <p className="weather">{trip.weather_summary}</p>}
        </div>
        <div className={'ring' + (total > 0 && pct === 100 ? ' full' : '')} style={{ '--p': pct }} role="progressbar" aria-label="Packing progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}>
          <div className="ring-in"><b>{pct}%</b><small>{done}/{total} packed</small></div>
        </div>
      </div>

      <div className="tools">
        <button className="btn-line sm" onClick={() => { if (done && confirm('Mark every item as not packed?')) onReset(); }}>Unpack everything</button>
        <button className="btn-line sm" onClick={() => window.print()}>Print list</button>
        {total > 0 && pct === 100 && <span className="done">All packed. Go have fun 🎉</span>}
      </div>

      <div className="cats">
        {cats.map(c => {
          const list = items.filter(i => i.category === c);
          return (
            <div className="cat" key={c}>
              <h3><span aria-hidden="true">{ICONS[c] || '📦'}</span>{c}<small>{list.filter(i => i.packed).length}/{list.length}</small></h3>
              {list.map(i => (
                <div className={'item' + (i.packed ? ' done' : '')} key={i.id}>
                  <input type="checkbox" id={'i' + i.id} checked={i.packed} onChange={e => onToggle(i, e.target.checked)} />
                  <span onClick={() => onToggle(i, !i.packed)}>{i.name}</span>
                  <button className="x" aria-label={'Remove ' + i.name} onClick={() => onRemove(i)}>×</button>
                </div>
              ))}
            </div>
          );
        })}
      </div>

      <form className="add" onSubmit={add}>
        <input placeholder="Forgot something? Add it here" aria-label="New item" value={name} onChange={e => setName(e.target.value)} />
        <button className="btn">Add item</button>
      </form>
    </section>
  );
}
