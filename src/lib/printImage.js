// Full-size derivatives made with ImageMagick convert -quality 96.
// Keep the original URL for new prints until their WebP is available.
const prints = import.meta.glob('../prints/*.webp', { eager: true, import: 'default' });

export function printImage(url) {
  const key = url.replace(/^\/images\/products\/(.+)\.png$/, '../prints/$1.webp');
  return prints[key] ?? url;
}

const phoneThumbnails = import.meta.glob('../phone-thumbnails/*.webp', { eager: true, import: 'default' });
const thumbnails = import.meta.glob('../thumbnails/*.webp', { eager: true, import: 'default' });

const avatars = import.meta.glob('../avatars/*.webp', { eager: true, import: 'default' });

function thumbnail(url) {
  const key = url.replace(/^\/images\/products\/(.+)\.png$/, '../thumbnails/$1.webp');
  return thumbnails[key];
}

export function smallImage(url) {
  if (!url) return url;
  const avatarKey = url.replace(/^\/images\/avatars\/(.+)\.png$/, '../avatars/$1.webp');
  return thumbnail(url) ?? avatars[avatarKey] ?? url;
}

export function cardSources(product) {
  const small = thumbnail(product.image);
  if (!small) return undefined;
  const phone = phoneThumbnails[`../phone-thumbnails/${product.slug}.webp`];
  const sources = `${small} 512w, ${printImage(product.image)} ${product.imageWidth}w`;
  return phone ? `${phone} 400w, ${sources}` : sources;
}
