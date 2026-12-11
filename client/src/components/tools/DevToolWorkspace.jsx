import React, { useEffect, useMemo, useState } from 'react';
import { Copy, Play, RefreshCw, CheckCircle2, AlertCircle, Trash2 } from 'lucide-react';
import {
  formatJson,
  minifyJson,
  validateJson,
  encodeBase64,
  decodeBase64,
  generateUuidV4,
  generateSecurePassword,
  minifyHtml,
  minifyCss,
  minifyJs,
  convertCase,
  analyzeText,
  testRegex,
  convertColor,
  computeLineDiff,
} from '../../utils/devProcessor';
import { useToast } from '../../context/ToastContext';
import { useToolUsage } from '../../hooks/useToolUsage';

const SAMPLES = {
  'json-formatter': '{"project":"UtilityHub","tools":53,"localFirst":true,"categories":["image","pdf","qr","developer"]}',
  'json-validator': '{"name": "UtilityHub", "valid": true}',
  'json-minifier': '{\n  "name": "UtilityHub",\n  "version": "1.0.0"\n}',
  'base64-encoder': 'Hello UtilityHub! 🚀',
  'base64-decoder': 'SGVsbG8gVXRpbGl0eUh1YiEg8J+agA==',
  'url-encoder': 'https://example.com/search?q=mern stack tools & more',
  'url-decoder': 'https%3A%2F%2Fexample.com%2Fsearch%3Fq%3Dmern%20stack%20tools',
  'html-minifier': '<!-- Navigation -->\n<div class="nav">\n  <a href="/">UtilityHub</a>\n</div>',
  'css-minifier': '/* Card styles */\n.card {\n  padding: 16px;\n  border-radius: 12px;\n}',
  'js-minifier': '// Sample helper\nfunction greet(name) {\n  const url = "https://utilityhub.local";\n  return `Hi ${name} from ${url}`;\n}',
  'case-converter': 'utility_hub_developer_tools',
  'word-counter': 'UtilityHub provides 53 fast, private online tools for images, PDFs, QR codes, and developers. Everything runs cleanly with zero external paid APIs.',
};

export default function DevToolWorkspace({ slug }) {
  const { toast } = useToast();
  const { trackUsage } = useToolUsage();

  const [input, setInput] = useState(SAMPLES[slug] || '');
  const [output, setOutput] = useState('');
  const [indent, setIndent] = useState(2);
  const [validationState, setValidationState] = useState(null);

  // UUID & Password state
  const [uuidCount, setUuidCount] = useState(5);
  const [uuidUpper, setUuidUpper] = useState(false);
  const [pwOpts, setPwOpts] = useState({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });

  // Regex state
  const [regexPattern, setRegexPattern] = useState('\\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Z|a-z]{2,}\\b');
  const [regexFlags, setRegexFlags] = useState('gi');
  const [regexSample, setRegexSample] = useState('Contact us at support@utilityhub.local or admin@example.org.');
  const [regexMatches, setRegexMatches] = useState([]);
  const [regexError, setRegexError] = useState('');

  // Timestamp state
  const [unixInput, setUnixInput] = useState(() => String(Math.floor(Date.now() / 1000)));
  const [dateInput, setDateInput] = useState(() => new Date().toISOString().slice(0, 16));

  // Color state
  const [hexColor, setHexColor] = useState('#4F46E5');

  // Diff state
  const [diffLeft, setDiffLeft] = useState('const app = "UtilityHub";\nconst version = 1;\nconst mode = "beta";');
  const [diffRight, setDiffRight] = useState('const app = "UtilityHub";\nconst version = 2;\nconst mode = "production";');

  useEffect(() => {
    setInput(SAMPLES[slug] || '');
    setOutput('');
    setValidationState(null);
    if (slug === 'uuid-generator') {
      setOutput(Array.from({ length: 5 }, () => generateUuidV4()).join('\n'));
    } else if (slug === 'password-generator') {
      setOutput(generateSecurePassword(pwOpts));
    }
  }, [slug]);

  const copyText = async (text) => {
    if (!text) return;
    await navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard.');
  };

  const runTransform = (caseMode = null) => {
    try {
      let res = '';
      if (slug === 'json-formatter') res = formatJson(input, indent);
      else if (slug === 'json-minifier') res = minifyJson(input);
      else if (slug === 'json-validator') {
        const v = validateJson(input);
        setValidationState(v);
        trackUsage(slug, { processingMode: 'client' });
        return;
      } else if (slug === 'base64-encoder') res = encodeBase64(input);
      else if (slug === 'base64-decoder') res = decodeBase64(input);
      else if (slug === 'url-encoder') res = encodeURIComponent(input);
      else if (slug === 'url-decoder') res = decodeURIComponent(input);
      else if (slug === 'html-minifier') res = minifyHtml(input);
      else if (slug === 'css-minifier') res = minifyCss(input);
      else if (slug === 'js-minifier') res = minifyJs(input);
      else if (slug === 'case-converter') res = convertCase(input, caseMode || 'camel');

      setOutput(res);
      trackUsage(slug, { processingMode: 'client' });
      toast.success('Completed.');
    } catch (err) {
      toast.error(err.message || 'Invalid input.');
    }
  };

  const wordStats = useMemo(() => (slug === 'word-counter' ? analyzeText(input) : null), [slug, input]);

  const colorResult = useMemo(() => {
    if (slug !== 'color-code-converter') return null;
    try {
      return { ok: true, ...convertColor(hexColor) };
    } catch (err) {
      return { ok: false, error: err.message };
    }
  }, [slug, hexColor]);

  const diffLines = useMemo(
    () => (slug === 'text-diff-checker' ? computeLineDiff(diffLeft, diffRight) : []),
    [slug, diffLeft, diffRight]
  );

  // Specialized Views
  if (slug === 'word-counter') {
    return (
      <div className="surface-card p-5 space-y-5">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {[
            ['Words', wordStats.words],
            ['Characters', wordStats.characters],
            ['No Spaces', wordStats.charactersNoSpaces],
            ['Sentences', wordStats.sentences],
            ['Paragraphs', wordStats.paragraphs],
            ['Read Time', `~${wordStats.readingTimeMin} min`],
          ].map(([label, val]) => (
            <div key={label} className="rounded-xl border border-zinc-200 bg-zinc-50 p-3 text-center dark:border-zinc-800 dark:bg-zinc-950">
              <p className="text-lg font-bold text-brand-600 dark:text-brand-400">{val}</p>
              <p className="text-[11px] text-zinc-500">{label}</p>
            </div>
          ))}
        </div>
        <textarea
          rows={10}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Start typing or paste your text..."
          className="input-field font-sans"
        />
        <div className="flex gap-2">
          <button type="button" onClick={() => copyText(input)} className="btn-secondary !text-xs">
            <Copy className="h-3.5 w-3.5" /> Copy Text
          </button>
          <button type="button" onClick={() => setInput('')} className="btn-ghost !text-xs">
            <Trash2 className="h-3.5 w-3.5" /> Clear
          </button>
        </div>
      </div>
    );
  }

  if (slug === 'uuid-generator') {
    const generate = () => {
      const count = Math.max(1, Math.min(50, Number(uuidCount) || 5));
      const list = Array.from({ length: count }, () => {
        const id = generateUuidV4();
        return uuidUpper ? id.toUpperCase() : id;
      });
      setOutput(list.join('\n'));
      trackUsage(slug, { processingMode: 'client' });
    };

    return (
      <div className="surface-card p-5 space-y-4">
        <div className="flex flex-wrap items-end gap-4">
          <div>
            <label className="mb-1 block text-xs font-medium">Quantity (1–50)</label>
            <input type="number" min={1} max={50} value={uuidCount} onChange={(e) => setUuidCount(Number(e.target.value))} className="input-field w-28" />
          </div>
          <label className="flex items-center gap-2 pb-2 text-xs font-medium">
            <input type="checkbox" checked={uuidUpper} onChange={(e) => setUuidUpper(e.target.checked)} className="h-4 w-4 accent-brand-600" />
            Uppercase
          </label>
          <button type="button" onClick={generate} className="btn-primary">
            <RefreshCw className="h-4 w-4" /> Generate UUIDs
          </button>
          <button type="button" onClick={() => copyText(output)} className="btn-secondary">
            <Copy className="h-4 w-4" /> Copy All
          </button>
        </div>
        <textarea rows={8} readOnly value={output} className="input-field font-mono text-xs" />
      </div>
    );
  }

  if (slug === 'password-generator') {
    const regen = () => {
      setOutput(generateSecurePassword(pwOpts));
      trackUsage(slug, { processingMode: 'client' });
    };
    return (
      <div className="surface-card p-5 space-y-5">
        <div className="flex flex-wrap items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-4 dark:border-zinc-800 dark:bg-zinc-950">
          <code className="flex-1 break-all font-mono text-base font-semibold text-brand-600 dark:text-brand-400">
            {output}
          </code>
          <button type="button" onClick={() => copyText(output)} className="btn-secondary !py-1.5 !text-xs">
            <Copy className="h-3.5 w-3.5" /> Copy
          </button>
          <button type="button" onClick={regen} className="btn-primary !py-1.5 !text-xs">
            <RefreshCw className="h-3.5 w-3.5" /> Regenerate
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="mb-1 block text-xs font-medium">Length: {pwOpts.length}</label>
            <input
              type="range"
              min={8}
              max={64}
              value={pwOpts.length}
              onChange={(e) => setPwOpts({ ...pwOpts, length: Number(e.target.value) })}
              className="w-full accent-brand-600"
            />
          </div>
          <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
            {['uppercase', 'lowercase', 'numbers', 'symbols'].map((k) => (
              <label key={k} className="flex items-center gap-1.5 capitalize">
                <input
                  type="checkbox"
                  checked={pwOpts[k]}
                  onChange={(e) => setPwOpts({ ...pwOpts, [k]: e.target.checked })}
                  className="h-4 w-4 accent-brand-600"
                />
                {k}
              </label>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (slug === 'regex-tester') {
    const runRegex = () => {
      setRegexError('');
      try {
        const res = testRegex(regexPattern, regexFlags, regexSample);
        setRegexMatches(res);
        trackUsage(slug, { processingMode: 'client' });
      } catch (err) {
        setRegexError(err.message);
        setRegexMatches([]);
      }
    };

    return (
      <div className="surface-card p-5 space-y-4">
        <div className="grid gap-3 sm:grid-cols-4">
          <div className="sm:col-span-3">
            <label className="mb-1 block text-xs font-medium">Regular Expression Pattern</label>
            <input type="text" value={regexPattern} onChange={(e) => setRegexPattern(e.target.value)} className="input-field font-mono text-xs" />
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium">Flags</label>
            <input type="text" value={regexFlags} onChange={(e) => setRegexFlags(e.target.value)} placeholder="gi" className="input-field font-mono text-xs" />
          </div>
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium">Sample Text</label>
          <textarea rows={5} value={regexSample} onChange={(e) => setRegexSample(e.target.value)} className="input-field font-mono text-xs" />
        </div>
        <button type="button" onClick={runRegex} className="btn-primary">
          <Play className="h-4 w-4" /> Test Expression
        </button>
        {regexError && <p className="text-xs font-medium text-rose-600">{regexError}</p>}
        <div className="rounded-xl border border-zinc-200 p-4 dark:border-zinc-800">
          <p className="text-xs font-semibold">Matches Found: {regexMatches.length}</p>
          {regexMatches.length > 0 && (
            <ul className="mt-2 space-y-1.5 font-mono text-xs">
              {regexMatches.map((m, i) => (
                <li key={`${m.index}-${i}`} className="rounded bg-zinc-50 px-2.5 py-1.5 dark:bg-zinc-950">
                  <span className="text-brand-600 dark:text-brand-400">"{m.match}"</span>{' '}
                  <span className="text-zinc-500">@ index {m.index}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'timestamp-converter') {
    const numeric = Number(unixInput.trim());
    const parsedFromUnix = !Number.isNaN(numeric)
      ? new Date(unixInput.trim().length >= 13 ? numeric : numeric * 1000)
      : null;
    const validUnix = parsedFromUnix && !Number.isNaN(parsedFromUnix.getTime());

    const parsedFromDate = new Date(dateInput);
    const validDate = !Number.isNaN(parsedFromDate.getTime());

    return (
      <div className="grid gap-5 md:grid-cols-2">
        <div className="surface-card p-5 space-y-4">
          <h3 className="text-sm font-semibold">Unix Timestamp &rarr; Human Date</h3>
          <input type="text" value={unixInput} onChange={(e) => setUnixInput(e.target.value)} className="input-field font-mono" />
          <button type="button" onClick={() => setUnixInput(String(Math.floor(Date.now() / 1000)))} className="btn-secondary !text-xs">
            Use Current Time
          </button>
          {validUnix ? (
            <dl className="space-y-2 text-xs">
              <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-950">
                <dt className="text-zinc-500">ISO 8601 (UTC)</dt>
                <dd className="font-mono font-medium">{parsedFromUnix.toISOString()}</dd>
              </div>
              <div className="rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-950">
                <dt className="text-zinc-500">Local Time</dt>
                <dd className="font-medium">{parsedFromUnix.toLocaleString()}</dd>
              </div>
            </dl>
          ) : (
            <p className="text-xs text-rose-600">Enter a valid Unix timestamp.</p>
          )}
        </div>

        <div className="surface-card p-5 space-y-4">
          <h3 className="text-sm font-semibold">Date &amp; Time &rarr; Unix Timestamp</h3>
          <input type="datetime-local" value={dateInput} onChange={(e) => setDateInput(e.target.value)} className="input-field" />
          {validDate && (
            <dl className="space-y-2 text-xs">
              <div className="flex items-center justify-between rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-950">
                <div>
                  <dt className="text-zinc-500">Seconds</dt>
                  <dd className="font-mono font-medium">{Math.floor(parsedFromDate.getTime() / 1000)}</dd>
                </div>
                <button type="button" onClick={() => copyText(String(Math.floor(parsedFromDate.getTime() / 1000)))} className="btn-ghost !p-1.5">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
              <div className="flex items-center justify-between rounded-lg bg-zinc-50 p-2.5 dark:bg-zinc-950">
                <div>
                  <dt className="text-zinc-500">Milliseconds</dt>
                  <dd className="font-mono font-medium">{parsedFromDate.getTime()}</dd>
                </div>
                <button type="button" onClick={() => copyText(String(parsedFromDate.getTime()))} className="btn-ghost !p-1.5">
                  <Copy className="h-3.5 w-3.5" />
                </button>
              </div>
            </dl>
          )}
        </div>
      </div>
    );
  }

  if (slug === 'color-code-converter') {
    return (
      <div className="surface-card p-5 space-y-5">
        <div className="flex flex-wrap items-center gap-4">
          <input
            type="color"
            value={colorResult?.ok ? colorResult.hex : '#4F46E5'}
            onChange={(e) => setHexColor(e.target.value)}
            className="h-14 w-20 cursor-pointer rounded-xl border border-zinc-300 dark:border-zinc-700"
          />
          <div className="flex-1 min-w-[200px]">
            <label className="mb-1 block text-xs font-medium">HEX Color</label>
            <input type="text" value={hexColor} onChange={(e) => setHexColor(e.target.value)} className="input-field font-mono" />
          </div>
        </div>
        {colorResult?.ok ? (
          <div className="grid gap-3 sm:grid-cols-3">
            {[
              ['HEX', colorResult.hex],
              ['RGB', colorResult.rgb],
              ['HSL', colorResult.hsl],
            ].map(([label, val]) => (
              <div key={label} className="flex items-center justify-between rounded-xl border border-zinc-200 p-3 dark:border-zinc-800">
                <div>
                  <p className="text-[11px] text-zinc-500">{label}</p>
                  <p className="font-mono text-sm font-semibold">{val}</p>
                </div>
                <button type="button" onClick={() => copyText(val)} className="btn-ghost !p-1.5" aria-label={`Copy ${label}`}>
                  <Copy className="h-4 w-4" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-xs text-rose-600">{colorResult?.error}</p>
        )}
      </div>
    );
  }

  if (slug === 'text-diff-checker') {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="surface-card p-4">
            <label className="mb-1.5 block text-xs font-semibold">Original Text</label>
            <textarea rows={7} value={diffLeft} onChange={(e) => setDiffLeft(e.target.value)} className="input-field font-mono text-xs" />
          </div>
          <div className="surface-card p-4">
            <label className="mb-1.5 block text-xs font-semibold">Modified Text</label>
            <textarea rows={7} value={diffRight} onChange={(e) => setDiffRight(e.target.value)} className="input-field font-mono text-xs" />
          </div>
        </div>
        <div className="surface-card p-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-zinc-500">Line Diff</h3>
          <div className="overflow-x-auto rounded-lg border border-zinc-200 font-mono text-xs dark:border-zinc-800">
            {diffLines.map((item, idx) => (
              <div
                key={idx}
                className={`px-3 py-1 whitespace-pre-wrap ${
                  item.type === 'added'
                    ? 'bg-emerald-50 text-emerald-900 dark:bg-emerald-950/60 dark:text-emerald-200'
                    : item.type === 'removed'
                      ? 'bg-rose-50 text-rose-900 dark:bg-rose-950/60 dark:text-rose-200'
                      : 'text-zinc-700 dark:text-zinc-300'
                }`}
              >
                <span className="mr-3 inline-block w-3 select-none opacity-60">
                  {item.type === 'added' ? '+' : item.type === 'removed' ? '-' : ' '}
                </span>
                {item.line}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Standard Input -> Transform -> Output Workspace (JSON, Base64, URL, Minifiers, Case Converter)
  return (
    <div className="surface-card p-5 space-y-4">
      <div>
        <label className="mb-1.5 block text-xs font-semibold">Input</label>
        <textarea
          rows={7}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Paste your text or code here..."
          className="input-field font-mono text-xs"
        />
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {slug === 'json-formatter' && (
          <select value={indent} onChange={(e) => setIndent(Number(e.target.value))} className="input-field !w-auto text-xs">
            <option value={2}>2 Spaces</option>
            <option value={4}>4 Spaces</option>
          </select>
        )}

        {slug === 'case-converter' ? (
          [
            ['upper', 'UPPERCASE'],
            ['lower', 'lowercase'],
            ['title', 'Title Case'],
            ['sentence', 'Sentence case'],
            ['camel', 'camelCase'],
            ['pascal', 'PascalCase'],
            ['snake', 'snake_case'],
            ['kebab', 'kebab-case'],
          ].map(([mode, label]) => (
            <button key={mode} type="button" onClick={() => runTransform(mode)} className="btn-secondary !py-1.5 !text-xs">
              {label}
            </button>
          ))
        ) : (
          <button type="button" onClick={() => runTransform()} className="btn-primary">
            <Play className="h-4 w-4" />
            Run Tool
          </button>
        )}

        <button type="button" onClick={() => { setInput(''); setOutput(''); setValidationState(null); }} className="btn-ghost !text-xs">
          <Trash2 className="h-3.5 w-3.5" /> Clear
        </button>
      </div>

      {validationState && (
        <div
          className={`flex items-center gap-2 rounded-xl border p-3.5 text-xs font-medium ${
            validationState.valid
              ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/60 dark:bg-emerald-950/50 dark:text-emerald-200'
              : 'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-900/60 dark:bg-rose-950/50 dark:text-rose-200'
          }`}
        >
          {validationState.valid ? <CheckCircle2 className="h-4 w-4" /> : <AlertCircle className="h-4 w-4" />}
          <span>{validationState.message}</span>
        </div>
      )}

      {slug !== 'json-validator' && (
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label className="text-xs font-semibold">
              Output {output && <span className="font-normal text-zinc-500">({output.length} chars)</span>}
            </label>
            <button type="button" onClick={() => copyText(output)} disabled={!output} className="btn-secondary !py-1 !px-2.5 !text-xs">
              <Copy className="h-3.5 w-3.5" /> Copy Output
            </button>
          </div>
          <textarea
            rows={7}
            readOnly
            value={output}
            placeholder="Output will appear here..."
            className="input-field bg-zinc-50 font-mono text-xs dark:bg-zinc-950"
          />
        </div>
      )}
    </div>
  );
}
