import { useEffect, useState, useSyncExternalStore } from 'react';
import {
  beginLoading,
  forceDismissOverlay,
  getSnapshot,
  subscribe,
} from '../../lib/loadingManager';

const MAHAMANTRA_LINES = [
  'Hare Krishna Hare Krishna',
  'Krishna Krishna Hare Hare',
  'Hare Rama Hare Rama',
  'Rama Rama Hare Hare',
];

const SLOW_REQUEST_MS = 12000;

function SacredEmblem() {
  return (
    <div className="spiritual-loader__emblem" aria-hidden="true">
      <svg
        className="spiritual-loader__lotus"
        viewBox="0 0 120 120"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <g stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round" opacity="0.45">
          <path d="M60 12C66 26 66 36 60 44C54 36 54 26 60 12Z" />
          <path d="M60 108C66 94 66 84 60 76C54 84 54 94 60 108Z" />
          <path d="M12 60C26 66 36 66 44 60C36 54 26 54 12 60Z" />
          <path d="M108 60C94 66 84 66 76 60C84 54 94 54 108 60Z" />
          <path d="M26 26C39 32 45 38 49 49C38 45 32 39 26 26Z" />
          <path d="M94 26C81 32 75 38 71 49C82 45 88 39 94 26Z" />
          <path d="M26 94C39 88 45 82 49 71C38 75 32 81 26 94Z" />
          <path d="M94 94C81 88 75 82 71 71C82 75 88 81 94 94Z" />
        </g>
      </svg>

      <progress aria-label="Loading" className="spiritual-spinner" />

      <svg
        className="spiritual-loader__tilak"
        viewBox="0 0 48 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M16 11C16 25 18 35 24 41C30 35 32 25 32 11"
          stroke="#b45309"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M24 41C19 45 18 52 24 56C30 52 29 45 24 41Z"
          fill="#1f5d42"
        />
        <circle cx="24" cy="21" r="2.6" fill="#d97706" />
      </svg>
    </div>
  );
}

export function SpiritualLoaderContent({ caption = 'IYF Sridham Mayapur', statusText = 'Chanting while loading…' }) {
  return (
    <div className="spiritual-loader__card">
      <div className="spiritual-loader__aura" aria-hidden="true" />
      <SacredEmblem />

      <div className="spiritual-loader__mantra" aria-hidden="true">
        {MAHAMANTRA_LINES.map((line, index) => (
          <p
            key={line}
            className="spiritual-loader__line"
            style={{ '--line-index': index }}
          >
            {line}
          </p>
        ))}
      </div>

      <p className="spiritual-loader__caption">{caption}</p>
      <p className="spiritual-loader__status">{statusText}</p>
    </div>
  );
}

export function GlobalLoader() {
  const snapshot = useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
  const [slowGeneration, setSlowGeneration] = useState(null);

  useEffect(() => {
    if (!snapshot.visible) return undefined;

    const currentGeneration = snapshot.generation;
    const slowTimer = window.setTimeout(() => {
      setSlowGeneration(currentGeneration);
    }, SLOW_REQUEST_MS);

    return () => window.clearTimeout(slowTimer);
  }, [snapshot.visible, snapshot.generation]);

  if (!snapshot.rendered) return null;

  const showDismiss = snapshot.visible && slowGeneration === snapshot.generation;
  const statusText =
    snapshot.reason === 'suspense'
      ? 'Opening sacred page…'
      : 'Preparing your response…';

  return (
    <div
      className="spiritual-loader spiritual-loader--overlay"
      role="status"
      aria-live="polite"
      aria-label="Loading"
      data-closing={snapshot.closing ? '' : undefined}
    >
      <SpiritualLoaderContent statusText={statusText} />

      {showDismiss && (
        <button
          type="button"
          className="spiritual-loader__dismiss"
          onClick={forceDismissOverlay}
        >
          Taking longer than expected — dismiss
        </button>
      )}
    </div>
  );
}

export function PageLoader() {
  useEffect(() => {
    const done = beginLoading('suspense', { immediate: true });
    return () => {
      done();
    };
  }, []);

  return (
    <div
      className="min-h-[55vh] w-full bg-[#fffdf8]"
      aria-hidden="true"
    />
  );
}
