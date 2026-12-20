import { brotliCompressSync, constants } from 'node:zlib';
import { acceptsBrotli } from './encoding.js';
import express, { Router } from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import _ from 'lodash';

const DATA = path.join(path.dirname(fileURLToPath(import.meta.url)), 'data');
const readData = (name) => fs.readFileSync(path.join(DATA, name));
const readJSON = (name) => JSON.parse(readData(name).toString());

const router = Router();
router.use(express.json({ limit: '1mb' }));

// ---------------------------------------------------------------------------
// Catalogue
// ---------------------------------------------------------------------------

// Support edits reviews on disk. Compare actual contents on every request
// so even a same-size edit within one timestamp tick invalidates the snapshot.
let snapshot;
function loadCatalogue() {
  const reviewsFile = readData('reviews.json');
  const productsFile = readData('products.json');
  if (snapshot && reviewsFile.equals(snapshot.reviewsFile) && productsFile.equals(snapshot.productsFile)) {
    return snapshot.catalogue;
  }

  const reviewsByProduct = Map.groupBy(JSON.parse(reviewsFile.toString()), (review) => review.productId);
  const catalogue = JSON.parse(productsFile.toString()).map((product) => {
    const reviews = reviewsByProduct.get(product.id) || [];
    reviews.sort((a, b) => b.createdAt.localeCompare(a.createdAt) || a.id.localeCompare(b.id));
    const rating = reviews.length ? Math.round(_.meanBy(reviews, 'rating') * 10) / 10 : 0;
    return { ...product, rating, reviewCount: reviews.length, reviews };
  });
  snapshot = { reviewsFile, productsFile, catalogue };
  return catalogue;
}

function matches(product, q) {
  const re = new RegExp(_.escapeRegExp(q), 'i');
  return re.test(product.title) || re.test(product.artist) || re.test(product.description) || product.tags.some((t) => re.test(t));
}

const SORTS = {
  featured: (list) => _.orderBy(list, [(p) => (p.featured ? 0 : 1), 'id'], ['asc', 'asc']),
  newest: (list) => _.orderBy(list, ['createdAt', 'id'], ['desc', 'asc']),
  'price-asc': (list) => _.orderBy(list, [(p) => p.prices.A4, 'id'], ['asc', 'asc']),
  'price-desc': (list) => _.orderBy(list, [(p) => p.prices.A4, 'id'], ['desc', 'asc']),
  rating: (list) => _.orderBy(list, ['rating', 'reviewCount', 'id'], ['desc', 'desc', 'asc']),
};

const STOP_WORDS = new Set(('the and a an it is to of i was in for on but with our my we this that than be as at had ' +
  'from did though quite very more even have has so are were me its it\'s').split(' '));

function tokenize(text) {
  return text.toLowerCase().split(/[^a-z']+/).filter((w) => w && !STOP_WORDS.has(w));
}

// A new snapshot creates new review arrays, releasing the old vectors.
const vectors = new WeakMap();

function wordVector(reviews) {
  if (vectors.has(reviews)) return vectors.get(reviews);
  const v = {};
  for (const r of reviews) for (const w of tokenize(`${r.title} ${r.body}`)) v[w] = (v[w] || 0) + 1;
  vectors.set(reviews, v);
  return v;
}

function cosine(a, b) {
  let dot = 0, na = 0, nb = 0;
  for (const k in a) { na += a[k] * a[k]; if (b[k]) dot += a[k] * b[k]; }
  for (const k in b) nb += b[k] * b[k];
  return na && nb ? dot / Math.sqrt(na * nb) : 0;
}

function jaccard(a, b) {
  const A = new Set(a), B = new Set(b);
  const inter = [...A].filter((x) => B.has(x)).length;
  return inter / new Set([...a, ...b]).size;
}

// "Customers also liked": tag overlap plus similarity of what reviewers wrote.
// Scores are rounded to 6 decimals; ties are broken by product id.
function related(product, all) {
  const vector = wordVector(product.reviews);
  return all
    .filter((p) => p.id !== product.id)
    .map((p) => {
      const score = 0.6 * jaccard(product.tags, p.tags) + 0.4 * cosine(vector, wordVector(p.reviews));
      return { p, score: Math.round(score * 1e6) / 1e6 };
    })
    .sort((a, b) => b.score - a.score || a.p.id.localeCompare(b.p.id))
    .slice(0, 4)
    .map(({ p }) => _.pick(p, ['id', 'slug', 'title', 'artist', 'category', 'prices', 'image', 'imageWidth', 'imageHeight', 'rating', 'reviewCount', 'createdAt', 'featured']));
}

function storeConfig() {
  return {
    currency: 'USD',
    freeShippingThreshold: 100,
    shippingFlatRate: 8,
    hero: {
      title: 'Art that slows the room down',
      subtitle: 'Archival generative prints from independent artists, printed to order on cotton rag paper.',
      image: '/images/hero.png',
      cta: 'Shop the collection',
    },
    promo: { text: 'Free shipping on orders over $100. New customers save 10% with code', code: 'LUMEN10' },
  };
}

router.get('/config', (req, res) => res.json(storeConfig()));

router.get('/products', (req, res) => {
  let list = loadCatalogue();
  const { q, category, sort = 'featured', minPrice, maxPrice } = req.query;
  if (q) list = list.filter((p) => matches(p, String(q)));
  if (category) {
    const cats = String(category).split(',');
    list = list.filter((p) => cats.includes(p.category));
  }
  if (minPrice) list = list.filter((p) => p.prices.A4 >= Number(minPrice));
  if (maxPrice) list = list.filter((p) => p.prices.A4 <= Number(maxPrice));
  list = (SORTS[sort] || SORTS.featured)(list);
  res.json({ total: list.length, products: list });
});

// loadCatalogue replaces all product objects when any product or review
// changes, so a recommendation list is valid for the lifetime of its key.
const recommendations = new WeakMap();

router.get('/products/:slug', (req, res) => {
  const products = loadCatalogue();
  const product = products.find((p) => p.slug === req.params.slug);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  if (!recommendations.has(product)) recommendations.set(product, related(product, products));
  res.json({ ...product, related: recommendations.get(product) });
});

function loadTestimonials() {
  return readJSON('testimonials.json').map(({ id, name, location, quote, avatar }) => ({ id, name, location, quote, avatar }));
}

router.get('/testimonials', (req, res) => res.json({ testimonials: loadTestimonials() }));

// The catalogue identity tracks both product and review bytes. Testimonials
// are edited separately, so include their contents in the snapshot too.
let storefront;
router.get('/storefront', (req, res) => {
  const catalogue = loadCatalogue();
  const testimonials = loadTestimonials();
  const key = JSON.stringify(testimonials);
  if (storefront?.catalogue !== catalogue || storefront.key !== key) {
    const products = SORTS.featured(catalogue).map(({ reviews, priceHistory, ...summary }) => summary);
    const json = JSON.stringify({ config: storeConfig(), products, testimonials });
    storefront = { catalogue, key, json };
  }
  res.type('json').vary('Accept-Encoding');
  if (!acceptsBrotli(req)) return res.send(storefront.json);
  storefront.br ??= brotliCompressSync(storefront.json, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 5 },
  });
  res.set('Content-Encoding', 'br').send(storefront.br);
});

// ---------------------------------------------------------------------------
// Newsletter, checkout, analytics
// ---------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const subscribers = new Set();

router.post('/newsletter', (req, res) => {
  const email = String(req.body?.email || '').trim().toLowerCase();
  if (!EMAIL_RE.test(email)) return res.status(400).json({ error: 'Please enter a valid email address.' });
  if (subscribers.has(email)) return res.json({ ok: true, message: 'You are already subscribed.' });
  subscribers.add(email);
  res.json({ ok: true, message: 'Thanks for subscribing!' });
});

let nextOrder = 100001;

router.post('/checkout', (req, res) => {
  const items = Array.isArray(req.body?.items) ? req.body.items : [];
  if (!items.length) return res.status(400).json({ error: 'Your cart is empty.' });
  const products = readJSON('products.json');
  let subtotal = 0;
  for (const item of items) {
    const product = products.find((p) => p.id === item.productId);
    const quantity = Number(item.quantity);
    if (!product || !product.sizes.includes(item.size) || !Number.isInteger(quantity) || quantity < 1 || quantity > 10) {
      return res.status(400).json({ error: 'Invalid cart item.' });
    }
    subtotal += product.prices[item.size] * quantity;
  }
  const shipping = subtotal >= 100 ? 0 : 8;
  res.json({ orderId: `LP-${nextOrder++}`, subtotal, shipping, total: subtotal + shipping });
});

const events = [];

router.post('/collect', express.text({ type: '*/*', limit: '64kb' }), (req, res) => {
  try {
    const event = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    events.push({ ...event, receivedAt: Date.now() });
    if (events.length > 10000) events.shift();
  } catch {
    return res.status(400).end();
  }
  res.status(204).end();
});

router.use((req, res) => res.status(404).json({ error: 'Not found' }));

export default router;
