import { acceptsBrotli } from './encoding.js';
import compression from 'compression';
import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { sortProducts } from '../src/lib/search.js';
import api from './api.js';
import { smallDetailMedia, compactCardMedia, phoneCardMedia, compactDetailMedia, phonePrintMedia } from '../src/lib/phonePrintMedia.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DIST = path.join(__dirname, '..', 'dist');

// The Vite manifest maps print slugs to content-hashed artwork URLs.
const manifestPath = path.join(DIST, 'manifest.json');
const manifest = fs.existsSync(manifestPath) ? JSON.parse(fs.readFileSync(manifestPath, 'utf8')) : {};

// Direct product visits can start the review chunk and its shared date
// dependency before React mounts. The entry module is already in the HTML.
const reviews = manifest['src/components/ReviewList.jsx'];
const reviewPreloads = reviews
  ? [reviews, ...(reviews.imports ?? []).filter((key) => key !== 'index.html').map((key) => manifest[key])]
    .map(({ file }) => `</${file}>; rel=preload; as=script; crossorigin`)
  : [];

function productPreloads(pathname) {
  const product = pathname.match(/^\/product\/([a-z0-9-]+)\/?$/);
  const print = product && manifest[`src/prints/${product[1]}.webp`];
  if (!print) return null;
  const large = manifest[`src/phone-prints/${product[1]}.webp`];
  const phone = manifest[`src/detail-prints/${product[1]}.webp`] ?? large;
  const small = manifest[`src/retina-thumbnails/${product[1]}.webp`];
  const mediumMedia = small ? `${phonePrintMedia} and (width > calc(288px + 6.5em))` : phonePrintMedia;
  const reducedMedia = large ? `((${phonePrintMedia}) or (${compactDetailMedia}))` : phonePrintMedia;
  const full = `</${print.file}>; rel=preload; as=image`;
  const artwork = phone ? [
    ...(small ? [`</${small.file}>; rel=preload; as=image; media="${smallDetailMedia}"`] : []),
    `</${phone.file}>; rel=preload; as=image; media="${mediumMedia}"`,
    ...(large ? [`</${large.file}>; rel=preload; as=image; media="${compactDetailMedia}"`] : []),
    `${full}; media="not all and ${reducedMedia}"`,
  ] : [full];
  return [
    ...artwork,
    ...reviewPreloads,
    `</api/products/${product[1]}>; rel=preload; as=fetch; crossorigin`,
  ].join(', ');
}

// Hint only the default shop grid. Product data can change after startup,
// so resolve its first row from the same catalogue and order as the client.
let shopHints;
function shopPreloads() {
  const source = fs.readFileSync(path.join(__dirname, 'data/products.json'));
  if (shopHints && source.equals(shopHints.source)) return shopHints.link;

  const products = JSON.parse(source.toString());
  const link = sortProducts(products, 'featured').slice(0, 2).flatMap(({ image }) => {
    const key = image.replace(/^\/images\/products\/(.+)\.png$/, 'src/phone-thumbnails/$1.webp');
    const thumbnail = manifest[key];
    const compact = manifest[key.replace('phone-thumbnails/', 'compact-thumbnails/')];
    const hint = (asset, media) => `</${asset.file}>; rel=preload; as=image; media="${media}"`;
    const wider = compact ? `${phoneCardMedia} and ((width > calc(368px + 3em)) or (resolution > 2dppx))` : phoneCardMedia;
    return [
      ...(compact ? [hint(compact, compactCardMedia)] : []),
      ...(thumbnail ? [hint(thumbnail, wider)] : []),
    ];
  }).join(', ');
  shopHints = { source, link };
  return link;
}

const app = express();
app.use(compression());

// HTML, API responses and unversioned public files must stay fresh.
app.disable('etag');
app.use((req, res, next) => {
  res.set('Cache-Control', 'no-store, max-age=0');
  next();
});

app.use('/api', api);

// Only Vite outputs get immutable caching. Their URLs change with their contents.
const versioned = new Set(Object.values(manifest)
  .flatMap(({ file, css = [], assets = [] }) => [file, ...css, ...assets])
  .filter((file) => file.startsWith('assets/'))
  .map((file) => path.join(DIST, file)));

// Keep the small compressed bundles in memory. Other encodings and range
// requests still use the regular static file and compression middleware.
const brotli = new Map();
for (const file of versioned) {
  if (/\.(css|js)$/.test(file) && fs.existsSync(file + '.br')) {
    brotli.set(file.slice(DIST.length), fs.readFileSync(file + '.br'));
  }
}

app.use((req, res, next) => {
  const bundle = brotli.get(req.path);
  if (!bundle || !['GET', 'HEAD'].includes(req.method)) return next();
  res.vary('Accept-Encoding');
  if (!acceptsBrotli(req)) return next();
  res.set('Content-Encoding', 'br');
  res.set('Cache-Control', 'public, max-age=31536000, immutable');
  res.type(path.extname(req.path)).send(bundle);
});

// Revalidate unversioned hero images on every visit, including after deploys.
app.get(['/images/hero-tall-mobile.webp', '/images/hero-portrait.webp', '/images/hero-portrait-mobile.webp', '/images/hero-display.webp', '/images/hero-display-mobile.webp'],
  express.static(DIST, {
    setHeaders(res) {
      res.set('Cache-Control', 'public, no-cache');
    },
  }));

app.use(express.static(DIST, {
  etag: false,
  lastModified: false,
  cacheControl: false,
  index: false,
  setHeaders(res, file) {
    if (versioned.has(file)) res.set('Cache-Control', 'public, max-age=31536000, immutable');
  },
}));

// Keep the shell alongside the manifest for this deployment. Link headers
// still depend on the URL and current catalogue, even for identical HTML.
const shellPath = path.join(DIST, 'index.html');
const shellBr = fs.existsSync(shellPath + '.br') ? fs.readFileSync(shellPath + '.br') : null;

// Single-page app: every other route is rendered in the browser.
app.get('/{*path}', (req, res) => {
  if (req.path === '/') {
    res.set('Link', [
      '</images/hero-tall-mobile.webp>; rel=preload; as=image; media="(max-width: 767px) and (max-aspect-ratio: 51/100)"; fetchpriority=high',
      '</images/hero-portrait-mobile.webp>; rel=preload; as=image; media="(max-width: 767px) and (51/100 < aspect-ratio <= 7/10)"; fetchpriority=high',
      '</images/hero-display-mobile.webp>; rel=preload; as=image; media="(max-width: 767px) and (aspect-ratio > 7/10)"; fetchpriority=high',
      '</images/hero-portrait.webp>; rel=preload; as=image; media="(width > 767px) and (max-aspect-ratio: 7/10)"; fetchpriority=high',
    ].join(', '));
  }
  const preloads = /^\/shop\/?$/.test(req.originalUrl) ? shopPreloads() : productPreloads(req.path);
  if (preloads) res.set('Link', preloads);
  res.vary('Accept-Encoding');
  res.type('html');
  if (shellBr && acceptsBrotli(req)) {
    return res.set('Content-Encoding', 'br').send(shellBr);
  }
  res.send(fs.readFileSync(shellPath, 'utf8'));
});

export default app;
