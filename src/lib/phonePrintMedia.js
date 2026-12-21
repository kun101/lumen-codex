// 864px covers a full viewport at 2x. Keep preload and picture selection in sync.
export const phonePrintMedia = '(max-width: 432px) and (max-resolution: 2dppx)';

// The product frame and container leave 6.5rem of horizontal space outside the print.
export const smallDetailMedia = '(max-width: calc(288px + 6.5em)) and (max-resolution: 2dppx)';
// Use 864px only outside the smaller 2× candidates. Each limit is
// floor(864 / density) plus the container gutters and frame padding.
export const compactDetailMedia = '((resolution > 2dppx) or (width > 432px)) and (' +
  '((max-width: calc(288px + 6.5em)) and (max-resolution: 3dppx)) or ' +
  '((max-width: calc(314px + 6.5em)) and (max-resolution: 2.75dppx)) or ' +
  '((max-width: calc(329px + 6.5em)) and (max-resolution: 2.625dppx)) or ' +
  '((max-width: calc(345px + 6.5em)) and (max-resolution: 2.5dppx)) or ' +
  '((max-width: calc(432px + 6.5em)) and (max-resolution: 2dppx)))';

// Each card occupies half the viewport minus 1.5rem of gutters.
export const compactCardMedia = '(max-width: calc(368px + 3em)) and (max-resolution: 2dppx)';
// A 400px thumbnail also covers 177 CSS pixels at 2.25× or 160 at 2.5×.
export const phoneCardMedia = '(((max-width: 440px) and (max-resolution: 2dppx)) or ' +
  '((max-width: calc(354px + 3em)) and (max-resolution: 2.25dppx)) or ' +
  '((max-width: calc(320px + 3em)) and (max-resolution: 2.5dppx)))';
