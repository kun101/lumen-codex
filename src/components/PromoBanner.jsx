import React, { useEffect, useState } from 'react';
import { useCatalogue } from '../context/AppContext.jsx';

const DISMISSED_KEY = 'lumen-promo-dismissed';

export default function PromoBanner() {
  const { config } = useCatalogue();
  const [state, setState] = useState(() =>
    localStorage.getItem(DISMISSED_KEY) === '1' ? 'dismissed' : 'waiting'
  );

  useEffect(() => {
    if (state !== 'waiting') return undefined;
    // Wait for the page to settle before showing the promotion.
    const timer = setTimeout(() => setState('visible'), 600);
    return () => clearTimeout(timer);
  }, [state]);

  if (state === 'dismissed') return null;

  const dismiss = () => {
    localStorage.setItem(DISMISSED_KEY, '1');
    setState('dismissed');
  };

  return (
    // Reserve the exact wrapped height without exposing the promotion early.
    <div
      className="promo-banner"
      style={state === 'waiting' ? { visibility: 'hidden' } : undefined}
      data-testid="promo-banner"
      role="region"
      aria-label="Promotion"
    >
      <div className="container d-flex align-items-center justify-content-center gap-2">
        <i className="fa-solid fa-truck-fast" aria-hidden="true" />
        <span>
          {config.promo.text} <strong>{config.promo.code}</strong>
        </span>
        <button type="button" className="promo-dismiss" aria-label="Dismiss promotion" data-testid="promo-dismiss" onClick={dismiss}>
          <i className="fa-solid fa-xmark" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
