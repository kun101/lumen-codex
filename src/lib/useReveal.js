import { useEffect } from 'react';

export function reveal() {
  const threshold = window.innerHeight - 40;
  const elements = Array.from(document.querySelectorAll('.reveal'));
  const tops = elements.map((el) => el.getBoundingClientRect().top);
  elements.forEach((el, i) => {
    if (tops[i] < threshold) {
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
