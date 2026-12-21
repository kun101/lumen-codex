// Base-relative keys let all sizes share the same filename.
const prints = import.meta.glob('./*.webp', { base: '../prints', eager: true, import: 'default' });
const covers = import.meta.glob('./*.webp', { base: '../home-prints', eager: true, import: 'default' });
const details = import.meta.glob('./*.webp', { base: '../detail-prints', eager: true, import: 'default' });
const phones = import.meta.glob('./*.webp', { base: '../phone-prints', eager: true, import: 'default' });
const compactCards = import.meta.glob('./*.webp', { base: '../compact-thumbnails', eager: true, import: 'default' });
const phoneThumbnails = import.meta.glob('./*.webp', { base: '../phone-thumbnails', eager: true, import: 'default' });
const retinaCards = import.meta.glob('./*.webp', { base: '../retina-thumbnails', eager: true, import: 'default' });
const thumbnails = import.meta.glob('./*.webp', { base: '../thumbnails', eager: true, import: 'default' });

const avatars = import.meta.glob('../avatars/*.webp', { eager: true, import: 'default' });

const compactAvatars = import.meta.glob('../avatars/2x/*.webp', { eager: true, import: 'default' });

// Testimonials display at 56 CSS pixels. Leave unknown avatars on the original URL.
export function avatarSources(url) {
  if (!url) return undefined;
  const key = url.replace(/^\/images\/avatars\/(.+)\.png$/, '$1.webp');
  const compact = compactAvatars[`../avatars/2x/${key}`];
  const full = avatars[`../avatars/${key}`];
  return compact && full ? `${compact} 112w, ${full} 168w` : undefined;
}

// Resolve a product URL once for every available image size.
function printKey(url) {
  return url.replace(/^\/images\/products\/(.+)\.png$/, './$1.webp');
}

export function printSources(url, card) {
  const key = printKey(url);
  return {
    full: prints[key] ?? url,
    cover: covers[key],
    medium: details[key],
    large: phones[key],
    compact: card && compactCards[key],
    narrow: card && phoneThumbnails[key],
    retina: retinaCards[key],
    small: card && thumbnails[key],
  };
}

export function smallImage(url) {
  if (!url) return url;
  const key = printKey(url);
  const avatarKey = url.replace(/^\/images\/avatars\/(.+)\.png$/, '../avatars/$1.webp');
  return compactCards[key] ?? thumbnails[key] ?? avatars[avatarKey] ?? url;
}
