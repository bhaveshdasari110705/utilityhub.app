/**
 * Lightweight input sanitization helpers to strip dangerous HTML/script tags
 * and NoSQL operator keys from user-supplied strings and objects.
 */
function sanitizeText(value, maxLength = 500) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/<[^>]*>?/gm, '')
    .replace(/[\u0000-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function stripMongoOperators(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  if (Array.isArray(obj)) return obj.map(stripMongoOperators);
  const clean = {};
  for (const [key, val] of Object.entries(obj)) {
    if (key.startsWith('$') || key.includes('.')) continue;
    clean[key] = stripMongoOperators(val);
  }
  return clean;
}

function sanitizeBodyMiddleware(req, _res, next) {
  if (req.body && typeof req.body === 'object') {
    req.body = stripMongoOperators(req.body);
  }
  next();
}

module.exports = { sanitizeText, stripMongoOperators, sanitizeBodyMiddleware };
