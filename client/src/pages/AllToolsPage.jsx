import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { TOOLS, TOOL_CATEGORIES } from '../data/toolsRegistry';
import ToolCard from '../components/common/ToolCard';
import EmptyState from '../components/common/EmptyState';
import AdSlot from '../components/common/AdSlot';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';

export default function AllToolsPage() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('all');
  const { siteConfig } = useAuth();
  const disabledSet = useMemo(() => new Set(siteConfig.disabledSlugs || []), [siteConfig.disabledSlugs]);

  useSEO({
    title: 'All 53 Online Tools',
    description:
      'Browse all 53 Image, PDF, QR Code, and Developer utilities available on UtilityHub.',
    path: '/tools',
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return TOOLS.filter((t) => {
      if (disabledSet.has(t.slug)) return false;
      if (category !== 'all' && t.category !== category) return false;
      if (!q) return true;
      return t.name.toLowerCase().includes(q) || t.shortDesc.toLowerCase().includes(q);
    });
  }, [query, category, disabledSet]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Tools</h1>
          <p className="mt-1 text-sm text-zinc-600 dark:text-zinc-400">
            Showing {filtered.length} utility tool{filtered.length === 1 ? '' : 's'} ready to use.
          </p>
        </div>

        <div className="relative w-full md:w-80">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-zinc-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter tools..."
            className="input-field pl-9"
          />
        </div>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setCategory('all')}
          className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
            category === 'all'
              ? 'bg-brand-600 text-white'
              : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
          }`}
        >
          All Categories
        </button>
        {TOOL_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategory(cat.id)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium transition ${
              category === cat.id
                ? 'bg-brand-600 text-white'
                : 'border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300'
            }`}
          >
            {cat.name}
          </button>
        ))}
      </div>

      <AdSlot slotId="all-tools-top" className="mt-6" />

      {filtered.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((tool) => (
            <ToolCard key={tool.slug} tool={tool} />
          ))}
        </div>
      ) : (
        <div className="mt-8">
          <EmptyState
            title="No matching tools found"
            description="Try a different keyword or clear the category filter."
            action={
              <button
                type="button"
                onClick={() => {
                  setQuery('');
                  setCategory('all');
                }}
                className="btn-secondary !text-xs"
              >
                Reset Filters
              </button>
            }
          />
        </div>
      )}
    </div>
  );
}
