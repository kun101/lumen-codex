import moment from 'moment';

const usd = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });

export function formatPrice(value) {
  return usd.format(value);
}

export function timeAgo(date) {
  return moment(date).fromNow();
}

export function longDate(date) {
  return moment(date).format('LL');
}

export const SIZE_LABELS = {
  A4: '21 × 29.7 cm',
  A3: '29.7 × 42 cm',
  A2: '42 × 59.4 cm',
};

export const CATEGORY_LABELS = {
  abstract: 'Abstract',
  geometric: 'Geometric',
  landscape: 'Landscape',
};
