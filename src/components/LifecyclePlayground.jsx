import React, { useCallback, useEffect, useRef, useState } from 'react';
import PhaseMeter from './PhaseMeter';
import LifecycleTimeline from './LifecycleTimeline';
import './LifecyclePlayground.css';

function LifecycleCard({ count, onLifecycleEvent }) {
  const renderCountRef = useRef(0);
  const skipFirstUpdateRef = useRef(true);

  renderCountRef.current += 1;

  useEffect(() => {
    onLifecycleEvent('mounting', 'Lifecycle card mounted with count 1.', renderCountRef.current);

    return () => {
      onLifecycleEvent('unmounting', 'Lifecycle card unmounted and cleanup ran.', renderCountRef.current);
    };
  }, []);

  useEffect(() => {
    if (skipFirstUpdateRef.current) {
      skipFirstUpdateRef.current = false;
      return;
    }

    onLifecycleEvent('updating', `Lifecycle card updated to count ${count}.`, renderCountRef.current);
  }, [count]);

  return (
    <article className="lifecycle-card" aria-label="lifecycle demo component">
      <div className="lifecycle-beacon__signal">
        <span className="lifecycle-beacon__phase-tag">Mounted now</span>
        <strong>Render #{renderCountRef.current}</strong>
      </div>

      <div className="lifecycle-beacon__copy">
        <p className="lifecycle-beacon__eyebrow">Simple lifecycle example</p>
        <h2>Lifecycle card</h2>
        <p>
          {count === 1
            ? 'The component has mounted and is showing its first state.'
            : 'The same component updated after the count changed.'}
        </p>
      </div>

      <dl className="lifecycle-beacon__facts">
        <div>
          <dt>Count</dt>
          <dd>{count}</dd>
        </div>
        <div>
          <dt>Phase</dt>
          <dd>{count === 1 ? 'Mounted' : 'Updated'}</dd>
        </div>
      </dl>
    </article>
  );
}

function LifecyclePlayground() {
  const [isVisible, setIsVisible] = useState(true);
  const [count, setCount] = useState(1);
  const [activePhase, setActivePhase] = useState('mounting');
  const [mountCount, setMountCount] = useState(0);
  const [updateCount, setUpdateCount] = useState(0);
  const [unmountCount, setUnmountCount] = useState(0);
  const [latestRender, setLatestRender] = useState(0);
  const [events, setEvents] = useState([]);
  const sequenceRef = useRef(0);

  const recordLifecycleEvent = useCallback((phase, message, currentRenderCount) => {
    sequenceRef.current += 1;
    setActivePhase(phase);
    setLatestRender(currentRenderCount);
    setEvents((currentEvents) => [{ id: sequenceRef.current, phase, message }, ...currentEvents].slice(0, 8));

    if (phase === 'mounting') {
      setMountCount((currentCount) => currentCount + 1);
    }

    if (phase === 'updating') {
      setUpdateCount((currentCount) => currentCount + 1);
    }

    if (phase === 'unmounting') {
      setUnmountCount((currentCount) => currentCount + 1);
    }
  }, []);

  function handleUpdateCard() {
    setCount((currentCount) => currentCount + 1);
  }

  function handleResetDemo() {
    setCount(1);
    setIsVisible(true);
  }

  return (
    <section className="playground-grid">
      <div className="studio-card studio-card--controls">
        <div className="studio-card__heading">
          <p className="studio-card__eyebrow">Simple controls</p>
          <h2>Use three actions</h2>
        </div>

        <div className="control-stack" aria-label="lifecycle controls panel">
          <p className="control-copy">
            Update the count to trigger a re-render, hide the card to unmount it, or reset the demo to the
            starting state.
          </p>

          <div className="control-actions">
            <button type="button" onClick={handleUpdateCard}>
              Update count
            </button>
            <button type="button" onClick={() => setIsVisible((currentValue) => !currentValue)}>
              {isVisible ? 'Hide card' : 'Show card'}
            </button>
            <button type="button" className="button-muted" onClick={handleResetDemo}>
              Reset demo
            </button>
          </div>
        </div>
      </div>

      <div className="playground-stage" aria-label="lifecycle stage area">
        <section className="studio-card studio-card--visual">
          <div className="studio-card__heading studio-card__heading--split">
            <div>
              <p className="studio-card__eyebrow">Lifecycle stage</p>
              <h3>One component walkthrough</h3>
            </div>
            <p className={`phase-pill phase-pill--${activePhase}`}>{activePhase}</p>
          </div>

          {isVisible ? (
            <LifecycleCard count={count} onLifecycleEvent={recordLifecycleEvent} />
          ) : (
            <article className="lifecycle-empty" aria-label="component hidden state">
              <p className="lifecycle-empty__eyebrow">Component hidden</p>
              <h2>Lifecycle card is unmounted.</h2>
              <p>The cleanup event stays in the timeline while the component is removed from the page.</p>
            </article>
          )}
        </section>

        <section className="phase-grid" aria-label="phase statistics">
          <PhaseMeter label="Mounted" value={isVisible ? 'Visible' : 'Hidden'} tone="mounting" />
          <PhaseMeter label="Last phase" value={activePhase} tone={activePhase} />
          <PhaseMeter label="Mount count" value={mountCount} tone="mounting" />
          <PhaseMeter label="Update count" value={updateCount} tone="updating" />
          <PhaseMeter label="Unmount count" value={unmountCount} tone="unmounting" />
          <PhaseMeter label="Latest render" value={latestRender || '-'} tone="updating" />
        </section>

        <LifecycleTimeline events={events} />
      </div>
    </section>
  );
}

export default LifecyclePlayground;
