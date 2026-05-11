import React from 'react';
import LifecyclePlayground from '../components/LifecyclePlayground';
import './LifecycleStudioPage.css';

function LifecycleStudioPage() {
  return (
    <main className="lifecycle-page">
      <section className="lifecycle-page__hero">
        <div className="lifecycle-page__hero-copy">
          <p className="lifecycle-page__eyebrow">React lifecycle studio</p>
          <h1>Learn mounting, updating, and unmounting with one small demo.</h1>
          <p>
            Use three simple actions to watch one React component appear, update, and disappear.
          </p>
        </div>

        <aside className="lifecycle-page__hero-rail" aria-label="lifecycle learning highlights">
          <article>
            <span>Mounting</span>
            <strong>The demo card appears for the first time.</strong>
          </article>
          <article>
            <span>Updating</span>
            <strong>The same component changes without leaving the page.</strong>
          </article>
          <article>
            <span>Unmounting</span>
            <strong>The cleanup log appears when the component is removed.</strong>
          </article>
        </aside>
      </section>

      <LifecyclePlayground />
    </main>
  );
}

export default LifecycleStudioPage;