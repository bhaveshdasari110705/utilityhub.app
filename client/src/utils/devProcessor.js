/**
 * Pure JavaScript local engines for all 18 Developer Tools.
 * Zero external APIs or network calls required.
 */

export function formatJson(input, spaces = 2) {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed, null, spaces);
}

export function minifyJson(input) {
  const parsed = JSON.parse(input);
  return JSON.stringify(parsed);
}

export function validateJson(input) {
  try {
    const parsed = JSON.parse(input);
    const type = Array.isArray(parsed) ? 'Array' : parsed === null ? 'null' : typeof parsed;
    const keys = parsed && typeof parsed === 'object' ? Object.keys(parsed).length : 0;
    return { valid: true, message: `Valid JSON (${type}${keys ? `, ${keys} top-level entries` : ''}).` };
  } catch (err) {
    return { valid: false, message: err.message };
  }
}

export function encodeBase64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  bytes.forEach((b) => {
    binary += String.fromCharCode(b);
  });
  return btoa(binary);
}

export function decodeBase64(encoded) {
  const binary = atob(encoded.trim());
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function generateUuidV4() {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
}

export function generateSecurePassword({
  length = 16,
  uppercase = true,
  lowercase = true,
  numbers = true,
  symbols = true,
}) {
  let pool = '';
  if (uppercase) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  if (lowercase) pool += 'abcdefghijklmnopqrstuvwxyz';
  if (numbers) pool += '0123456789';
  if (symbols) pool += '!@#$%^&*()-_=+[]{}|;:,.<>?';
  if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz0123456789';

  const clamped = Math.max(6, Math.min(128, Number(length) || 16));
  const randomValues = new Uint32Array(clamped);
  crypto.getRandomValues(randomValues);
  let out = '';
  for (let i = 0; i < clamped; i++) {
    out += pool[randomValues[i] % pool.length];
  }
  return out;
}

export function minifyHtml(html) {
  return String(html || '')
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/>\s+</g, '><')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function minifyCss(css) {
  return String(css || '')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\s*([{}:;,>~+])\s*/g, '$1')
    .replace(/;}/g, '}')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

/**
 * Lightweight client-side JavaScript minifier that preserves string literals
 * while stripping comments and collapsing whitespace.
 */
export function minifyJs(code) {
  const strings = [];
  const placeholder = (idx) => `___UH_STR_${idx}___`;

  const withoutStrings = String(code || '').replace(
    /(["'`])(?:\\.|(?!\1)[^\\\r\n])*\1/g,
    (match) => {
      const idx = strings.push(match) - 1;
      return placeholder(idx);
    }
  );

  const compact = withoutStrings
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
    .replace(/\s*\n\s*/g, '\n')
    .replace(/[ \t]{2,}/g, ' ')
    .replace(/\s*([=+\-*/<>!&|?:;,{}()[\]])\s*/g, '$1')
    .replace(/\n+/g, '\n')
    .trim();

  return compact.replace(/___UH_STR_(\d+)___/g, (_, idx) => strings[Number(idx)]);
}

export function convertCase(text, mode) {
  const str = String(text || '');
  const words = str
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/[_\-]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  switch (mode) {
    case 'upper':
      return str.toUpperCase();
    case 'lower':
      return str.toLowerCase();
    case 'title':
      return str.replace(/\w\S*/g, (w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase());
    case 'sentence':
      return str.toLowerCase().replace(/(^\s*\w|[.!?]\s*\w)/g, (c) => c.toUpperCase());
    case 'camel':
      return words
        .map((w, i) => (i === 0 ? w.toLowerCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()))
        .join('');
    case 'pascal':
      return words.map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase()).join('');
    case 'snake':
      return words.map((w) => w.toLowerCase()).join('_');
    case 'kebab':
      return words.map((w) => w.toLowerCase()).join('-');
    default:
      return str;
  }
}

export function analyzeText(text) {
  const str = String(text || '');
  const trimmed = str.trim();
  const words = trimmed ? trimmed.split(/\s+/).length : 0;
  const characters = str.length;
  const charactersNoSpaces = str.replace(/\s/g, '').length;
  const sentences = trimmed ? (trimmed.match(/[.!?]+/g) || []).length || 1 : 0;
  const paragraphs = trimmed ? trimmed.split(/\n\s*\n/).filter((p) => p.trim()).length : 0;
  const readingTimeMin = Math.max(1, Math.ceil(words / 200));
  return { words, characters, charactersNoSpaces, sentences, paragraphs, readingTimeMin };
}

export function testRegex(pattern, flags, sampleText) {
  const safeFlags = flags.includes('g') ? flags : `${flags}g`;
  const regex = new RegExp(pattern, safeFlags);
  const matches = [];
  let match;
  let guard = 0;
  while ((match = regex.exec(sampleText)) !== null && guard < 500) {
    matches.push({
      match: match[0],
      index: match.index,
      groups: match.slice(1),
    });
    if (match[0] === '') regex.lastIndex += 1;
    guard += 1;
  }
  return matches;
}

export function convertColor(hexInput) {
  let clean = String(hexInput || '').trim().replace(/^#/, '');
  if (clean.length === 3) clean = clean.split('').map((c) => c + c).join('');
  if (!/^[0-9a-fA-F]{6}$/.test(clean)) {
    throw new Error('Enter a valid 3-digit or 6-digit HEX color (e.g., #4F46E5).');
  }
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);

  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0;
  const l = (max + min) / 2;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));

  if (d !== 0) {
    if (max === rn) h = ((gn - bn) / d) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h = Math.round(h * 60);
    if (h < 0) h += 360;
  }

  return {
    hex: `#${clean.toUpperCase()}`,
    rgb: `rgb(${r}, ${g}, ${b})`,
    hsl: `hsl(${h}, ${Math.round(s * 100)}%, ${Math.round(l * 100)}%)`,
    r,
    g,
    b,
  };
}

/**
 * Line-by-line Longest Common Subsequence (LCS) text diff checker.
 */
export function computeLineDiff(leftText, rightText) {
  const a = String(leftText || '').split('\n');
  const b = String(rightText || '').split('\n');
  const m = a.length;
  const n = b.length;

  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) dp[i][j] = 1 + dp[i + 1][j + 1];
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }

  const diff = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      diff.push({ type: 'same', line: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      diff.push({ type: 'removed', line: a[i] });
      i++;
    } else {
      diff.push({ type: 'added', line: b[j] });
      j++;
    }
  }
  while (i < m) diff.push({ type: 'removed', line: a[i++] });
  while (j < n) diff.push({ type: 'added', line: b[j++] });

  return diff;
}
