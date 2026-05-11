import React from 'react';

function PhaseMeter({ label, value, tone }) {
  return (
    <article className={`phase-meter phase-meter--${tone}`}>
      <p className="phase-meter__label">{label}</p>
      <strong>{value}</strong>
    </article>
  );
}

export default PhaseMeter;