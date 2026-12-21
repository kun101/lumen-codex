import React from 'react';
import { printSources } from '../lib/printImage.js';
import { smallDetailMedia, compactCardMedia, phoneCardMedia, compactDetailMedia, phonePrintMedia } from '../lib/phonePrintMedia.js';

// Keep the full-size source for larger displays and prints without a derivative.
export default function PrintImage({ image, card = false, detail = false, home = false, ...props }) {
  const { full, cover, medium, large, compact, narrow, small, retina } = printSources(image, card);
  const phone = (detail && medium) || large;
  return (
    <picture>
      {/* The home carousel and tiles leave 1.5rem of horizontal gutters. */}
      {home && medium && <source media="(max-width: calc(336px + 1.5em)) and (max-resolution: 2dppx)" srcSet={medium} />}
      {home && cover && <source media="(max-width: calc(392px + 1.5em)) and (max-resolution: 2dppx)" srcSet={cover} />}
      {/* The 864px print covers 432px at 2×, 384px at 2.25× or 345px at 2.5×. */}
      {home && large && (
        <source
          media="(max-width: calc(432px + 1.5em)) and (max-resolution: 2dppx),
                 (max-width: calc(384px + 1.5em)) and (max-resolution: 2.25dppx),
                 (max-width: calc(345px + 1.5em)) and (max-resolution: 2.5dppx)"
          srcSet={large}
        />
      )}
      {/* Two-column cards have 24px gutters. Keep at least two source pixels per CSS pixel. */}
      {compact && <source media={compactCardMedia} srcSet={compact} />}
      {narrow && <source media={phoneCardMedia} srcSet={narrow} />}
      {/* 512px covers a 186px card at 2.75× or a 170px card at 3×. */}
      {small && (
        <source
          media="(max-width: 560px) and (max-resolution: 2dppx),
                 (max-width: calc(454px + 3em)) and (max-resolution: 2.25dppx),
                 (max-width: calc(408px + 3em)) and (max-resolution: 2.5dppx),
                 (max-width: calc(390px + 3em)) and (max-resolution: 2.625dppx),
                 (max-width: 420px) and (max-resolution: 2.75dppx),
                 (max-width: 388px) and (max-resolution: 3dppx)"
          srcSet={small}
        />
      )}
      {/* A 192px card needs 576 pixels on a 3× phone. */}
      {card && retina && <source media="(max-width: calc(384px + 3em)) and (max-resolution: 3dppx)" srcSet={retina} />}
      {/* 672px covers 192 CSS pixels at 3.5× or 168 at 4×. */}
      {card && medium && (
        <source
          media="(max-width: 480px) and (max-resolution: 3dppx),
                 (max-width: calc(384px + 3em)) and (max-resolution: 3.5dppx),
                 (max-width: calc(336px + 3em)) and (max-resolution: 4dppx)"
          srcSet={medium}
        />
      )}
      {detail && retina && <source media={smallDetailMedia} srcSet={retina} />}
      {detail && large && <source media={compactDetailMedia} srcSet={large} />}
      {phone && <source media={card ? '(max-resolution: 2dppx), (max-width: 560px) and (max-resolution: 3dppx), (max-width: calc(432px + 3em)) and (max-resolution: 4dppx)' : phonePrintMedia} srcSet={phone} />}
      <img {...props} src={full} />
    </picture>
  );
}
