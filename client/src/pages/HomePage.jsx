import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Image as ImageIcon,
  FileText,
  QrCode,
  Code2,
  Shield,
  Zap,
  Cpu,
  ArrowRight,
} from 'lucide-react';
import { TOOLS, TOOL_CATEGORIES } from '../data/toolsRegistry';
import ToolCard from '../components/common/ToolCard';
import AdSlot from '../components/common/AdSlot';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';

const CATEGORY_ICONS = {
  image: ImageIcon,
  pdf: FileText,
  qr: QrCode,
  developer: Code2,
};

const FEATURED_SLUGS = [
  'image-compressor',
  'merge-pdf',
  'wifi-qr-generator',
  'json-formatter',
  'pdf-to-images',
  'image-resizer',
  'vcard-qr-generator',
  'password-generator',
];

export default function HomePage() {
  const [query, setQuery] = useState('');
  const { siteConfig } = useAuth();
  const disabledSet = useMemo(() => new Set(siteConfig.disabledSlugs || []), [siteConfig.disabledSlugs]);

  useSEO({
    title: 'Fast, Private Online Image, PDF, QR & Developer Tools',
    description:
      '53 fast, privacy-first everyday tools in one clean SaaS workspace. Compress images, edit PDFs, generate QR codes, and transform developer data locally.',
    path: '/',
    structuredData: {
      '@context': 'https://schema.org',
      '@type': 'WebApplication',
      name: 'UtilityHub',
      applicationCategory: 'UtilitiesApplication',
      operatingSystem: 'Any',
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    },
  });

  const activeTools = useMemo(() => TOOLS.filter((t) => !disabledSet.has(t.slug)), [disabledSet]);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return activeTools
      .filter(
        (t) =>
          t.name.toLowerCase().includes(q) ||
          t.shortDesc.toLowerCase().includes(q) ||
          t.category.toLowerCase().includes(q)
      )
      .slice(0, 8);
  }, [query, activeTools]);

  const featuredTools = useMemo(
    () => FEATURED_SLUGS.map((s) => activeTools.find((t) => t.slug === s)).filter(Boolean),
    [activeTools]
  );

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-zinc-200/80 bg-white dark:border-zinc-800/80 dark:bg-zinc-950">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-brand-200 bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:border-brand-900 dark:bg-brand-950/70 dark:text-brand-300">
              <Zap className="h-3.5 w-3.5" />
              53 Local-First Utilities · Zero Paid APIs
            </span>
            <h1 className="mt-5 text-4xl font-bold tracking-tight text-zinc-900 dark:text-white sm:text-5xl">
              Every daily file &amp; developer tool,{' '}
              <span className="text-brand-600 dark:text-brand-400">in one crisp workspace.</span>
            </h1>
            <p className="mt-4 text-base leading-relaxed text-zinc-600 dark:text-zinc-400">
              Compress images, merge and split PDFs, build custom PNG/SVG QR codes, and format
              developer data—fast, private, and completely usable for free.
            </p>

            {/* Quick Search */}
            <div className="relative mx-auto mt-8 max-w-xl">
              <Search className="pointer-events-none absolute left-4 top-3.5 h-5 w-5 text-zinc-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search 53 tools (e.g., compress, merge pdf, wifi qr, json)..."
                aria-label="Search tools"
                className="w-full rounded-xl border border-zinc-300 bg-white py-3 pl-11 pr-4 text-sm shadow-sm transition focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
              />
              {searchResults.length > 0 && (
                <div className="absolute left-0 right-0 z-20 mt-2 overflow-hidden rounded-xl border border-zinc-200 bg-white text-left shadow-xl dark:border-zinc-800 dark:bg-zinc-900">
                  {searchResults.map((tool) => (
                    <Link
                      key={tool.slug}
                      to={`/tools/${tool.slug}`}
                      className="flex items-center justify-between px-4 py-2.5 text-sm hover:bg-zinc-50 dark:hover:bg-zinc-800/70"
                    >
                      <div>
                        <p className="font-medium text-zinc-900 dark:text-zinc-100">{tool.name}</p>
                        <p className="text-xs text-zinc-500 line-clamp-1">{tool.shortDesc}</p>
                      </div>
                      <ArrowRight className="h-4 w-4 shrink-0 text-zinc-400" />
                    </Link>
                  ))}
                </div>
              )}
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
              <Link to="/tools" className="btn-primary">
                Explore All 53 Tools
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link to="/register" className="btn-secondary">
                Create Free Account
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Browse by Category</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Focused toolkits organized for creators, students, and engineers.
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {TOOL_CATEGORIES.map((cat) => {
            const Icon = CATEGORY_ICONS[cat.id];
            const count = activeTools.filter((t) => t.category === cat.id).length;
            return (
              <Link
                key={cat.id}
                to={`/${cat.slug}`}
                className="group surface-card p-6 transition hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:hover:border-brand-700"
              >
                <div className={`mb-4 inline-flex rounded-xl p-2.5 ${cat.badgeBg}`}>
                  <Icon className="h-5 w-5" />
                </div>
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-semibold text-zinc-900 group-hover:text-brand-600 dark:text-zinc-100 dark:group-hover:text-brand-400">
                    {cat.name}
                  </h3>
                  <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-xs font-medium text-zinc-600 dark:bg-zinc-800 dark:text-zinc-300">
                    {count}
                  </span>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {cat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* Popular Tools */}
      <section className="mx-auto max-w-7xl px-4 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold tracking-tight">Popular Utilities</h2>
            <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
              Jump straight into the most-used tools on UtilityHub.
            </p>
          </div>
          <Link to="/tools" className="text-sm font-medium text-brand-600 hover:underline dark:text-brand-400">
            View all &rarr;
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {featuredTools.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>

        <AdSlot slotId="home-mid-banner" className="mt-10" />
      </section>

      {/* Architecture Highlights */}
      <section className="border-t border-zinc-200/80 bg-white py-16 dark:border-zinc-800/80 dark:bg-zinc-950">
        <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 md:grid-cols-3 lg:px-8">
          <div className="surface-card p-6">
            <Shield className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            <h3 className="mt-3 text-base font-semibold">Privacy-First Processing</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Most image, PDF, QR, and developer tools run directly inside your browser. Server
              endpoints operate in memory without permanently storing private uploads.
            </p>
          </div>
          <div className="surface-card p-6">
            <Cpu className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            <h3 className="mt-3 text-base font-semibold">Zero Third-Party APIs</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Powered by open-source libraries—HTML5 Canvas, Sharp, pdf-lib, pdfjs-dist, qrcode,
              and JSZip—so there are no hidden API keys or surprise paywalls.
            </p>
          </div>
          <div className="surface-card p-6">
            <Zap className="h-6 w-6 text-brand-600 dark:text-brand-400" />
            <h3 className="mt-3 text-base font-semibold">Personal Workspace</h3>
            <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              Optional free accounts sync your favourite tools, recent history, and light/dark
              theme preferences across sessions.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
