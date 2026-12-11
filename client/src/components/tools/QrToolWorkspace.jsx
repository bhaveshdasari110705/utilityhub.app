import React, { useEffect, useMemo, useState } from 'react';
import { Download, FileCode2, Copy } from 'lucide-react';
import {
  buildWifiPayload,
  buildWhatsAppPayload,
  buildEmailPayload,
  buildPhonePayload,
  buildVCardPayload,
  generateQrDataUrl,
  generateQrSvg,
} from '../../utils/qrProcessor';
import { downloadDataUrl, downloadText } from '../../utils/downloadFile';
import { useToast } from '../../context/ToastContext';
import { useToolUsage } from '../../hooks/useToolUsage';

const COLOR_PRESETS = [
  { name: 'Classic', dark: '#111827', light: '#ffffff' },
  { name: 'Indigo', dark: '#3730a3', light: '#eef2ff' },
  { name: 'Emerald', dark: '#065f46', light: '#ecfdf5' },
  { name: 'Crimson', dark: '#9f1239', light: '#fff1f2' },
  { name: 'Slate', dark: '#0f172a', light: '#f8fafc' },
];

export default function QrToolWorkspace({ slug }) {
  const { toast } = useToast();
  const { trackUsage } = useToolUsage();

  // Payload fields
  const [url, setUrl] = useState('https://utilityhub.local');
  const [plainText, setPlainText] = useState('Hello from UtilityHub!');
  const [wifi, setWifi] = useState({ ssid: '', password: '', encryption: 'WPA', hidden: false });
  const [whatsapp, setWhatsapp] = useState({ phone: '', message: 'Hello!' });
  const [emailData, setEmailData] = useState({ email: '', subject: '', body: '' });
  const [phone, setPhone] = useState('');
  const [vcard, setVcard] = useState({
    firstName: '',
    lastName: '',
    org: '',
    title: '',
    phone: '',
    email: '',
    website: '',
  });

  // Design options
  const [size, setSize] = useState(320);
  const [margin, setMargin] = useState(2);
  const [ecLevel, setEcLevel] = useState('M');
  const [darkColor, setDarkColor] = useState('#111827');
  const [lightColor, setLightColor] = useState('#ffffff');

  const [pngUrl, setPngUrl] = useState('');
  const [svgMarkup, setSvgMarkup] = useState('');

  const payload = useMemo(() => {
    switch (slug) {
      case 'text-qr-generator':
        return plainText.trim();
      case 'wifi-qr-generator':
        return wifi.ssid.trim() ? buildWifiPayload(wifi) : '';
      case 'whatsapp-qr-generator':
        return whatsapp.phone.trim() ? buildWhatsAppPayload(whatsapp) : '';
      case 'email-qr-generator':
        return emailData.email.trim() ? buildEmailPayload(emailData) : '';
      case 'phone-qr-generator':
        return phone.trim() ? buildPhonePayload(phone) : '';
      case 'vcard-qr-generator':
        return vcard.firstName.trim() || vcard.lastName.trim() || vcard.phone.trim()
          ? buildVCardPayload(vcard)
          : '';
      default:
        return url.trim();
    }
  }, [slug, url, plainText, wifi, whatsapp, emailData, phone, vcard]);

  useEffect(() => {
    let active = true;
    async function renderQr() {
      if (!payload) {
        setPngUrl('');
        setSvgMarkup('');
        return;
      }
      try {
        const opts = { width: size, margin, errorCorrectionLevel: ecLevel, darkColor, lightColor };
        const [png, svg] = await Promise.all([
          generateQrDataUrl(payload, opts),
          generateQrSvg(payload, opts),
        ]);
        if (active) {
          setPngUrl(png);
          setSvgMarkup(svg);
        }
      } catch {
        if (active) {
          setPngUrl('');
          setSvgMarkup('');
        }
      }
    }
    renderQr();
    return () => {
      active = false;
    };
  }, [payload, size, margin, ecLevel, darkColor, lightColor]);

  const handleDownloadPng = () => {
    if (!pngUrl) return toast.error('Enter content to generate a QR code first.');
    downloadDataUrl(pngUrl, `utilityhub-${slug}.png`);
    trackUsage(slug, { processingMode: 'client' });
    toast.success('Downloaded QR code PNG.');
  };

  const handleDownloadSvg = () => {
    if (!svgMarkup) return toast.error('Enter content to generate a QR code first.');
    downloadText(svgMarkup, `utilityhub-${slug}.svg`, 'image/svg+xml;charset=utf-8');
    trackUsage(slug, { processingMode: 'client' });
    toast.success('Downloaded QR code SVG.');
  };

  const handleCopyPayload = async () => {
    if (!payload) return;
    await navigator.clipboard.writeText(payload);
    toast.success('Copied encoded QR payload.');
  };

  return (
    <div className="grid gap-6 lg:grid-cols-5">
      {/* Left: Inputs & Customization */}
      <div className="surface-card p-5 space-y-5 lg:col-span-3">
        <h3 className="text-sm font-semibold">QR Content</h3>

        {slug === 'text-qr-generator' && (
          <div>
            <label className="mb-1.5 block text-xs font-medium">Plain Text</label>
            <textarea
              rows={4}
              value={plainText}
              onChange={(e) => setPlainText(e.target.value)}
              placeholder="Enter text to encode..."
              className="input-field"
            />
          </div>
        )}

        {slug === 'wifi-qr-generator' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Network Name (SSID)</label>
              <input
                type="text"
                value={wifi.ssid}
                onChange={(e) => setWifi({ ...wifi, ssid: e.target.value })}
                placeholder="MyHomeWiFi"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Password</label>
              <input
                type="text"
                value={wifi.password}
                onChange={(e) => setWifi({ ...wifi, password: e.target.value })}
                placeholder="Wi-Fi password"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Encryption</label>
              <select
                value={wifi.encryption}
                onChange={(e) => setWifi({ ...wifi, encryption: e.target.value })}
                className="input-field"
              >
                <option value="WPA">WPA / WPA2 / WPA3</option>
                <option value="WEP">WEP</option>
                <option value="nopass">None (Open)</option>
              </select>
            </div>
            <label className="flex items-center gap-2 self-end pb-2 text-xs font-medium">
              <input
                type="checkbox"
                checked={wifi.hidden}
                onChange={(e) => setWifi({ ...wifi, hidden: e.target.checked })}
                className="h-4 w-4 rounded accent-brand-600"
              />
              Hidden SSID
            </label>
          </div>
        )}

        {slug === 'whatsapp-qr-generator' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium">WhatsApp Number (with country code)</label>
              <input
                type="text"
                value={whatsapp.phone}
                onChange={(e) => setWhatsapp({ ...whatsapp, phone: e.target.value })}
                placeholder="e.g. 919876543210"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Pre-filled Message (optional)</label>
              <textarea
                rows={3}
                value={whatsapp.message}
                onChange={(e) => setWhatsapp({ ...whatsapp, message: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
        )}

        {slug === 'email-qr-generator' && (
          <div className="space-y-3">
            <div>
              <label className="mb-1 block text-xs font-medium">Recipient Email</label>
              <input
                type="email"
                value={emailData.email}
                onChange={(e) => setEmailData({ ...emailData, email: e.target.value })}
                placeholder="hello@example.com"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Subject</label>
              <input
                type="text"
                value={emailData.subject}
                onChange={(e) => setEmailData({ ...emailData, subject: e.target.value })}
                placeholder="Inquiry"
                className="input-field"
              />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Body</label>
              <textarea
                rows={3}
                value={emailData.body}
                onChange={(e) => setEmailData({ ...emailData, body: e.target.value })}
                className="input-field"
              />
            </div>
          </div>
        )}

        {slug === 'phone-qr-generator' && (
          <div>
            <label className="mb-1 block text-xs font-medium">Phone Number</label>
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+1 555 123 4567"
              className="input-field"
            />
          </div>
        )}

        {slug === 'vcard-qr-generator' && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">First Name</label>
              <input type="text" value={vcard.firstName} onChange={(e) => setVcard({ ...vcard, firstName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Last Name</label>
              <input type="text" value={vcard.lastName} onChange={(e) => setVcard({ ...vcard, lastName: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Organization</label>
              <input type="text" value={vcard.org} onChange={(e) => setVcard({ ...vcard, org: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Job Title</label>
              <input type="text" value={vcard.title} onChange={(e) => setVcard({ ...vcard, title: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Phone</label>
              <input type="tel" value={vcard.phone} onChange={(e) => setVcard({ ...vcard, phone: e.target.value })} className="input-field" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Email</label>
              <input type="email" value={vcard.email} onChange={(e) => setVcard({ ...vcard, email: e.target.value })} className="input-field" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Website</label>
              <input type="url" value={vcard.website} onChange={(e) => setVcard({ ...vcard, website: e.target.value })} placeholder="https://example.com" className="input-field" />
            </div>
          </div>
        )}

        {![
          'text-qr-generator',
          'wifi-qr-generator',
          'whatsapp-qr-generator',
          'email-qr-generator',
          'phone-qr-generator',
          'vcard-qr-generator',
        ].includes(slug) && (
          <div>
            <label className="mb-1.5 block text-xs font-medium">URL or Content</label>
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="input-field"
            />
          </div>
        )}

        {/* Style & Technical Options */}
        <div className="border-t border-zinc-200 pt-4 dark:border-zinc-800 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-zinc-500">
              Appearance &amp; Error Correction
            </h4>
            <div className="flex flex-wrap gap-1.5">
              {COLOR_PRESETS.map((preset) => (
                <button
                  key={preset.name}
                  type="button"
                  onClick={() => {
                    setDarkColor(preset.dark);
                    setLightColor(preset.light);
                  }}
                  className="rounded-md border border-zinc-200 px-2 py-0.5 text-[11px] font-medium hover:border-brand-500 dark:border-zinc-700"
                >
                  {preset.name}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium">Foreground Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={darkColor} onChange={(e) => setDarkColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-zinc-300 dark:border-zinc-700" />
                <input type="text" value={darkColor} onChange={(e) => setDarkColor(e.target.value)} className="input-field font-mono text-xs" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Background Color</label>
              <div className="flex items-center gap-2">
                <input type="color" value={lightColor} onChange={(e) => setLightColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-zinc-300 dark:border-zinc-700" />
                <input type="text" value={lightColor} onChange={(e) => setLightColor(e.target.value)} className="input-field font-mono text-xs" />
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Size ({size} × {size} px)</label>
              <input type="range" min={160} max={1024} step={32} value={size} onChange={(e) => setSize(Number(e.target.value))} className="w-full accent-brand-600" />
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium">Quiet-Zone Margin ({margin})</label>
              <input type="range" min={0} max={8} value={margin} onChange={(e) => setMargin(Number(e.target.value))} className="w-full accent-brand-600" />
            </div>
            <div className="sm:col-span-2">
              <label className="mb-1 block text-xs font-medium">Error Correction Level</label>
              <select value={ecLevel} onChange={(e) => setEcLevel(e.target.value)} className="input-field">
                <option value="L">L — Low (7% recovery, cleanest pattern)</option>
                <option value="M">M — Medium (15% recovery, recommended default)</option>
                <option value="Q">Q — Quartile (25% recovery)</option>
                <option value="H">H — High (30% recovery, best for print)</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Right: Live Preview & Export */}
      <div className="surface-card flex flex-col items-center justify-between p-6 lg:col-span-2">
        <div className="w-full text-center">
          <h3 className="text-sm font-semibold">Live QR Preview</h3>
          <p className="mt-0.5 text-xs text-zinc-500">Generated locally via qrcode</p>
        </div>

        <div className="my-6 flex h-64 w-64 items-center justify-center rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
          {pngUrl ? (
            <img src={pngUrl} alt="Generated QR code" className="max-h-full max-w-full rounded" />
          ) : (
            <span className="text-xs text-zinc-400">Fill in the fields to generate a QR code</span>
          )}
        </div>

        <div className="w-full space-y-2.5">
          <button
            type="button"
            onClick={handleDownloadPng}
            disabled={!pngUrl}
            className="btn-primary w-full"
          >
            <Download className="h-4 w-4" />
            Download PNG ({size}px)
          </button>
          <button
            type="button"
            onClick={handleDownloadSvg}
            disabled={!svgMarkup}
            className="btn-secondary w-full"
          >
            <FileCode2 className="h-4 w-4" />
            Download Vector SVG
          </button>
          <button
            type="button"
            onClick={handleCopyPayload}
            disabled={!payload}
            className="btn-ghost w-full !text-xs"
          >
            <Copy className="h-3.5 w-3.5" />
            Copy Encoded Payload
          </button>
        </div>
      </div>
    </div>
  );
}
