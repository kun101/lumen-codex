import moment from 'moment';

export function catalogueDate(date) {
  // Catalogue dates represent local midnight. Skip general ISO parsing for this format.
  return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(date)
    ? moment([Number(date.slice(0, 4)), Number(date.slice(5, 7)) - 1, Number(date.slice(8))])
    : moment(date);
}
