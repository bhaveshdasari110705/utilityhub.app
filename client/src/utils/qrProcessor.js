import QRCode from 'qrcode';

export function buildWifiPayload({ ssid, password, encryption = 'WPA', hidden = false }) {
  const escape = (str) => String(str || '').replace(/([\\;,:"])/g, '\\$1');
  return `WIFI:T:${encryption};S:${escape(ssid)};P:${escape(password)};H:${hidden ? 'true' : 'false'};;`;
}

export function buildWhatsAppPayload({ phone, message }) {
  const cleanPhone = String(phone || '').replace(/[^\d]/g, '');
  const encodedMsg = message ? `?text=${encodeURIComponent(message)}` : '';
  return `https://wa.me/${cleanPhone}${encodedMsg}`;
}

export function buildEmailPayload({ email, subject, body }) {
  const params = new URLSearchParams();
  if (subject) params.set('subject', subject);
  if (body) params.set('body', body);
  const query = params.toString();
  return `mailto:${email || ''}${query ? `?${query}` : ''}`;
}

export function buildPhonePayload(phone) {
  return `tel:${String(phone || '').replace(/[^\d+]/g, '')}`;
}

export function buildVCardPayload({ firstName, lastName, org, title, phone, email, website }) {
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${lastName || ''};${firstName || ''};;;`,
    `FN:${[firstName, lastName].filter(Boolean).join(' ') || 'Contact'}`,
  ];
  if (org) lines.push(`ORG:${org}`);
  if (title) lines.push(`TITLE:${title}`);
  if (phone) lines.push(`TEL;TYPE=CELL:${phone}`);
  if (email) lines.push(`EMAIL:${email}`);
  if (website) lines.push(`URL:${website}`);
  lines.push('END:VCARD');
  return lines.join('\n');
}

export async function generateQrDataUrl(text, options = {}) {
  const {
    width = 320,
    margin = 2,
    errorCorrectionLevel = 'M',
    darkColor = '#111827',
    lightColor = '#ffffff',
  } = options;

  return QRCode.toDataURL(text, {
    width: Math.max(120, Math.min(1200, Number(width) || 320)),
    margin: Math.max(0, Math.min(10, Number(margin) || 2)),
    errorCorrectionLevel,
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}

export async function generateQrSvg(text, options = {}) {
  const {
    width = 320,
    margin = 2,
    errorCorrectionLevel = 'M',
    darkColor = '#111827',
    lightColor = '#ffffff',
  } = options;

  return QRCode.toString(text, {
    type: 'svg',
    width: Math.max(120, Math.min(1200, Number(width) || 320)),
    margin: Math.max(0, Math.min(10, Number(margin) || 2)),
    errorCorrectionLevel,
    color: {
      dark: darkColor,
      light: lightColor,
    },
  });
}
