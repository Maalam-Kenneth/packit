'use client';
import { rangeText, countdown } from '@/lib/dates';

export default function TripList({ trips, onOpen, onDelete }) {
  return (
    <section className="sheet" id="savedSheet">
      <h2>Your trips</h2>
      <div className="trips">
        {trips.length === 0 && <div className="empty">No trips yet. Pick your dates above and your list lands here.</div>}
        {trips.map(t => (
          <div className="trip" key={t.id}>
            <span className="badge">{countdown(t) || 'No dates'}</span>
            <div><b>{t.destination}</b><br /><small>{rangeText(t)} · {t.trip_type}</small></div>
            <div className="acts">
              <button className="btn sm" onClick={() => onOpen(t.id)}>Open list</button>
              <button className="btn-line sm" onClick={() => { if (confirm('Delete this trip and its list?')) onDelete(t.id); }}>Delete</button>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
