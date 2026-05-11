import React from 'react';

function LifecycleTimeline({ events }) {
  return (
    <section className="studio-card studio-card--timeline">
      <div className="studio-card__heading">
        <p className="studio-card__eyebrow">Lifecycle log</p>
        <h3>Event timeline</h3>
      </div>

      <ol className="lifecycle-timeline" aria-label="lifecycle event timeline" aria-live="polite">
        {events.map((event) => (
          <li key={event.id} className={`lifecycle-timeline__item lifecycle-timeline__item--${event.phase}`}>
            <span>{event.phase}</span>
            <p>{event.message}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

export default LifecycleTimeline;