// Full-size derivatives made with ImageMagick convert -quality 96.
// Keep the original URL for new prints until their WebP is available.
const prints = import.meta.glob('../prints/*.webp', { eager: true, import: 'default' });

export function printImage(url) {
  const key = url.replace(/^\/images\/products\/(.+)\.png$/, '../prints/$1.webp');
  return prints[key] ?? url;
}
