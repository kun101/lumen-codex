import React from 'react';
import { phoneThumbnail, printImage, thumbnail } from '../lib/printImage.js';
import { compactCardMedia, phoneCardMedia, compactDetailMedia, phonePrintMedia } from '../lib/phonePrintMedia.js';

// Featured prints and category covers, resized from masters at WebP quality 96.
const compactCards = import.meta.glob('../compact-thumbnails/*.webp', { eager: true, import: 'default' });
const covers = import.meta.glob('../home-prints/*.webp', { eager: true, import: 'default' });
const phones = import.meta.glob('../phone-prints/*.webp', { eager: true, import: 'default' });

// The product frame leaves at most 328 CSS pixels for artwork on a 432px phone.
const details = import.meta.glob('../detail-prints/*.webp', { eager: true, import: 'default' });

// Keep the full-size source for larger displays and prints without a derivative.
export default function PrintImage({ image, card = false, detail = false, home = false, ...props }) {
  const key = image.replace(/^\/images\/products\/(.+)\.png$/, '$1.webp');
  const cover = home && covers[`../home-prints/${key}`];
  const medium = (detail || card || home) && details[`../detail-prints/${key}`];
  const large = phones[`../phone-prints/${key}`];
  const phone = (detail && medium) || large;
  const compact = card && compactCards[`../compact-thumbnails/${key}`];
  const narrow = card && phoneThumbnail(image);
  const small = card && thumbnail(image);
  return (
    <picture>
      {/* The home carousel and tiles leave 1.5rem of horizontal gutters. */}
      {home && medium && <source media="(max-width: calc(336px + 1.5em)) and (max-resolution: 2dppx)" srcSet={medium} />}
      {cover && <source media="(max-width: calc(392px + 1.5em)) and (max-resolution: 2dppx)" srcSet={cover} />}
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
                 (max-width: 420px) and (max-resolution: 2.75dppx),
                 (max-width: 388px) and (max-resolution: 3dppx)"
          srcSet={small}
        />
      )}
      {/* At 480px, the two-column grid needs 216 × 3 = 648px per print. */}
      {card && medium && <source media="(max-width: 480px) and (max-resolution: 3dppx)" srcSet={medium} />}
      {detail && large && <source media={compactDetailMedia} srcSet={large} />}
      {phone && <source media={card ? '(max-resolution: 2dppx), (max-width: 560px) and (max-resolution: 3dppx)' : phonePrintMedia} srcSet={phone} />}
      <img {...props} src={printImage(image)} />
    </picture>
  );
}
