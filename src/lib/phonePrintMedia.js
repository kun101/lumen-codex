// 864px covers a full viewport at 2x. Keep preload and picture selection in sync.
export const phonePrintMedia = '(max-width: 432px) and (max-resolution: 2dppx)';

// The product frame and container leave 6.5rem of horizontal space outside the print.
// 864px covers 288 CSS pixels at 3× or 314 at 2.75×.
export const compactDetailMedia = '(resolution > 2dppx) and (' +
  '((max-width: calc(288px + 6.5em)) and (max-resolution: 3dppx)) or ' +
  '((max-width: calc(314px + 6.5em)) and (max-resolution: 2.75dppx)))';

// Each card occupies half the viewport minus 1.5rem of gutters.
export const compactCardMedia = '(max-width: calc(368px + 3em)) and (max-resolution: 2dppx)';
export const phoneCardMedia = '(max-width: 440px) and (max-resolution: 2dppx)';
