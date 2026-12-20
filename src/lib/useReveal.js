import { useEffect } from 'react';

export function reveal() {
  const threshold = window.innerHeight - 40;
  const elements = Array.from(document.querySelectorAll('.reveal'));
  // Keep the original indices for staggered delays, but skip completed fades.
  const entering = elements.map((el) =>
    !el.classList.contains('is-visible') && el.getBoundingClientRect().top < threshold
  );
  elements.forEach((el, i) => {
    if (entering[i]) {
      el.classList.add('is-visible');
      el.style.transitionDelay = `${(i % 4) * 60}ms`;
    }
  });
}

// Fade sections in as they scroll into view.
export function useReveal() {
  useEffect(() => {
    reveal();
    window.addEventListener('scroll', reveal);
    window.addEventListener('resize', reveal);
    return () => {
      window.removeEventListener('scroll', reveal);
      window.removeEventListener('resize', reveal);
    };
  });
}
