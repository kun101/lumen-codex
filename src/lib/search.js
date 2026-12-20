export const PRICE_RANGES = {
  any: { label: 'Any price', test: () => true },
  'under-40': { label: 'Under $40', test: (p) => p.prices.A4 < 40 },
  '40-60': { label: '$40 – $60', test: (p) => p.prices.A4 >= 40 && p.prices.A4 <= 60 },
  'over-60': { label: 'Over $60', test: (p) => p.prices.A4 > 60 },
};

export const SORT_OPTIONS = {
  featured: 'Featured',
  newest: 'Newest',
  'price-asc': 'Price: low to high',
  'price-desc': 'Price: high to low',
  rating: 'Top rated',
};

export function matchesQuery(product, query) {
  const q = query.trim().toLowerCase();
  if (!q) return true;
  return (
    product.title.toLowerCase().includes(q) ||
    product.artist.toLowerCase().includes(q) ||
    product.description.toLowerCase().includes(q) ||
    product.tags.some((t) => t.toLowerCase().includes(q))
  );
}

// Use code-unit order for ISO dates and IDs, matching the API across locales.
function compare(a, b) {
  return a < b ? -1 : a > b ? 1 : 0;
}

export function sortProducts(list, sort) {
  const products = list.slice();
  const byId = (a, b) => compare(a.id, b.id);
  switch (sort) {
    case 'newest':
      return products.sort((a, b) => compare(b.createdAt, a.createdAt) || byId(a, b));
    case 'price-asc':
      return products.sort((a, b) => a.prices.A4 - b.prices.A4 || byId(a, b));
    case 'price-desc':
      return products.sort((a, b) => b.prices.A4 - a.prices.A4 || byId(a, b));
    case 'rating':
      return products.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount || byId(a, b));
    default:
      return products.sort((a, b) => Number(!!b.featured) - Number(!!a.featured) || byId(a, b));
  }
}

function levenshtein(a, b, row) {
  for (let j = 0; j <= b.length; j++) row[j] = j;
  for (let i = 1; i <= a.length; i++) {
    // Save the previous diagonal before overwriting each cell in place.
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(above + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}

// Build only on a failed search. Replacing the catalogue starts a fresh index.
const vocabulary = new WeakMap();

function suggestionWords(products) {
  if (!vocabulary.has(products)) {
    const words = new Set();
    for (const p of products) {
      const text = `${p.title} ${p.artist} ${p.tags.join(' ')} ${p.description}`;
      for (const word of text.toLowerCase().split(/[^a-z]+/)) {
        if (word.length >= 3) words.add(word);
      }
    }
    vocabulary.set(products, [...words].sort());
  }
  return vocabulary.get(products);
}

// "Did you mean …?" — the closest word from titles, artists, tags and descriptions.
// Ties are broken alphabetically. Returns null when nothing is reasonably close.
export function suggestTerm(query, products) {
  const q = query.trim().toLowerCase();
  if (q.length < 3) return null;
  const row = [];
  let best = null;
  let bestDistance = Math.max(1, Math.floor(q.length / 3)) + 1;
  for (const word of suggestionWords(products)) {
    // Length difference bounds edit distance. The earlier word wins ties.
    if (Math.abs(q.length - word.length) >= bestDistance) continue;
    const d = levenshtein(q, word, row);
    if (d < bestDistance) {
      best = word;
      bestDistance = d;
    }
  }
  return best;
}
