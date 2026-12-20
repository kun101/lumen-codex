// Full-size derivatives made with ImageMagick convert -quality 96.
// Keep the original URL for new prints until their WebP is available.
const prints = import.meta.glob('../prints/*.webp', { eager: true, import: 'default' });

export function printImage(url) {
  const key = url.replace(/^\/images\/products\/(.+)\.png$/, '../prints/$1.webp');
  return prints[key] ?? url;
}

const compactCards = import.meta.glob('../compact-thumbnails/*.webp', { eager: true, import: 'default' });
const phoneThumbnails = import.meta.glob('../phone-thumbnails/*.webp', { eager: true, import: 'default' });
const thumbnails = import.meta.glob('../thumbnails/*.webp', { eager: true, import: 'default' });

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

export function compactThumbnail(url) {
  return compactCards[url.replace(/^\/images\/products\/(.+)\.png$/, '../compact-thumbnails/$1.webp')];
}

export function thumbnail(url) {
  const key = url.replace(/^\/images\/products\/(.+)\.png$/, '../thumbnails/$1.webp');
  return thumbnails[key];
}

export function smallImage(url) {
  if (!url) return url;
  const avatarKey = url.replace(/^\/images\/avatars\/(.+)\.png$/, '../avatars/$1.webp');
  return compactThumbnail(url) ?? thumbnail(url) ?? avatars[avatarKey] ?? url;
}

export function phoneThumbnail(url) {
  return phoneThumbnails[url.replace(/^\/images\/products\/(.+)\.png$/, '../phone-thumbnails/$1.webp')];
}
