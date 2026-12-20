import Negotiator from 'negotiator';

const encodings = ['br', 'gzip', 'deflate', 'identity'];
export function acceptsBrotli(req) {
  return !req.headers.range && new Negotiator(req).encoding(encodings, { preferred: encodings }) === 'br';
}
