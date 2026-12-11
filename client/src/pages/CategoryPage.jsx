import React, { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { getCategoryBySlug, getToolsByCategory } from '../data/toolsRegistry';
import ToolCard from '../components/common/ToolCard';
import AdSlot from '../components/common/AdSlot';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';

export default function CategoryPage({ categorySlug }) {
  const category = getCategoryBySlug(categorySlug);
  const { siteConfig } = useAuth();
  const disabledSet = useMemo(() => new Set(siteConfig.disabledSlugs || []), [siteConfig.disabledSlugs]);

  const tools = useMemo(() => {
    if (!category) return [];
    return getToolsByCategory(category.id).filter((t) => !disabledSet.has(t.slug));
  }, [category, disabledSet]);

  useSEO({
    title: category ? category.name : 'Tools Category',
    description: category?.description || 'Browse UtilityHub tools by category.',
    path: `/${categorySlug}`,
  });

  if (!category) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Category not found</h1>
        <Link to="/tools" className="btn-primary mt-4">
          Browse All Tools
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <span className={`inline-block rounded-full px-3 py-1 text-xs font-medium ${category.badgeBg}`}>
          {tools.length} Tools Available
        </span>
        <h1 className="mt-3 text-3xl font-bold tracking-tight">{category.name}</h1>
        <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          {category.description}
        </p>
      </div>

      <AdSlot slotId={`category-${category.id}`} className="mt-6" />

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tools.map((tool) => (
          <ToolCard key={tool.slug} tool={tool} />
        ))}
      </div>
    </div>
  );
}
