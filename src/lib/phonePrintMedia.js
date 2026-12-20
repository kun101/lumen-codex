// 864px covers a full viewport at 2x. Keep preload and picture selection in sync.
export const phonePrintMedia = '(max-width: 432px) and (max-resolution: 2dppx)';

// The product frame and container leave 6.5rem of horizontal space outside the print.
// A 288px print needs 864 source pixels at 3×.
export const compactDetailMedia = '(max-width: calc(288px + 6.5em)) and (resolution > 2dppx) and (max-resolution: 3dppx)';

// Each card occupies half the viewport minus 1.5rem of gutters.
export const compactCardMedia = '(max-width: calc(368px + 3em)) and (max-resolution: 2dppx)';
export const phoneCardMedia = '(max-width: 440px) and (max-resolution: 2dppx)';
