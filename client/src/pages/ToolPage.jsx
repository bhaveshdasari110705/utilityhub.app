import React, { useMemo } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, Star, AlertTriangle } from 'lucide-react';
import { TOOLS_BY_SLUG, TOOL_CATEGORIES, getToolsByCategory } from '../data/toolsRegistry';
import ImageToolWorkspace from '../components/tools/ImageToolWorkspace';
import PdfToolWorkspace from '../components/tools/PdfToolWorkspace';
import QrToolWorkspace from '../components/tools/QrToolWorkspace';
import DevToolWorkspace from '../components/tools/DevToolWorkspace';
import ToolFAQ from '../components/common/ToolFAQ';
import ToolCard from '../components/common/ToolCard';
import AdSlot from '../components/common/AdSlot';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { useSEO } from '../hooks/useSEO';

export default function ToolPage() {
  const { slug } = useParams();
  const tool = TOOLS_BY_SLUG[slug];
  const { user, siteConfig, toggleFavourite } = useAuth();
  const { toast } = useToast();

  const category = useMemo(
    () => (tool ? TOOL_CATEGORIES.find((c) => c.id === tool.category) : null),
    [tool]
  );

  const isDisabled = Boolean(siteConfig.disabledSlugs?.includes(slug));
  const isFav = Boolean(user?.favourites?.includes(slug));

  const relatedTools = useMemo(() => {
    if (!tool) return [];
    return getToolsByCategory(tool.category)
      .filter((t) => t.slug !== tool.slug && !siteConfig.disabledSlugs?.includes(t.slug))
      .slice(0, 4);
  }, [tool, siteConfig.disabledSlugs]);

  useSEO({
    title: tool ? tool.seoTitle : 'Tool Not Found',
    description: tool ? tool.seoDescription : 'Explore 53 online utilities on UtilityHub.',
    path: `/tools/${slug || ''}`,
    structuredData: tool
      ? {
          '@context': 'https://schema.org',
          '@type': 'SoftwareApplication',
          name: `${tool.name} — UtilityHub`,
          applicationCategory: 'UtilitiesApplication',
          operatingSystem: 'Web',
          description: tool.description,
          offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
        }
      : null,
  });

  if (!tool) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Tool not found</h1>
        <p className="mt-2 text-sm text-zinc-500">
          The utility you requested does not exist or may have moved.
        </p>
        <Link to="/tools" className="btn-primary mt-5">
          Browse All Tools
        </Link>
      </div>
    );
  }

  const handleFav = async () => {
    if (!user) {
      toast.info('Sign in to save favourite tools.');
      return;
    }
    try {
      const added = await toggleFavourite(tool.slug);
      toast.success(added ? 'Saved to favourites.' : 'Removed from favourites.');
    } catch {
      toast.error('Could not update favourites.');
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="mb-5 flex items-center gap-1.5 text-xs text-zinc-500">
        <Link to="/" className="hover:text-brand-600">Home</Link>
        <ChevronRight className="h-3.5 w-3.5" />
        {category && (
          <>
            <Link to={`/${category.slug}`} className="hover:text-brand-600">
              {category.name}
            </Link>
            <ChevronRight className="h-3.5 w-3.5" />
          </>
        )}
        <span className="font-medium text-zinc-900 dark:text-zinc-200">{tool.name}</span>
      </nav>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="max-w-3xl">
          <h1 className="text-3xl font-bold tracking-tight">{tool.name}</h1>
          <p className="mt-2 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
            {tool.description}
          </p>
        </div>

        <button type="button" onClick={handleFav} className="btn-secondary !text-xs">
          <Star className={`h-4 w-4 ${isFav ? 'fill-amber-400 text-amber-500' : ''}`} />
          {isFav ? 'Favourited' : 'Save Favourite'}
        </button>
      </div>

      {/* Main Tool Workspace */}
      <div className="mt-8">
        {isDisabled ? (
          <div className="surface-card flex items-start gap-3 p-6 text-sm text-amber-700 dark:text-amber-300">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
            <div>
              <h2 className="font-semibold">Tool Temporarily Disabled</h2>
              <p className="mt-1 text-xs text-zinc-600 dark:text-zinc-400">
                An administrator has temporarily paused this tool. Please check back later or use
                another utility from the catalog.
              </p>
            </div>
          </div>
        ) : (
          <>
            {tool.category === 'image' && <ImageToolWorkspace slug={tool.slug} />}
            {tool.category === 'pdf' && <PdfToolWorkspace slug={tool.slug} />}
            {tool.category === 'qr' && <QrToolWorkspace slug={tool.slug} />}
            {tool.category === 'developer' && <DevToolWorkspace slug={tool.slug} />}
          </>
        )}
      </div>

      <AdSlot slotId={`tool-${tool.slug}`} className="mt-8" />

      {/* Instructions */}
      {tool.steps?.length > 0 && (
        <section className="mt-10 surface-card p-6">
          <h2 className="text-lg font-semibold">How to Use {tool.name}</h2>
          <ol className="mt-3 list-decimal space-y-2 pl-5 text-sm text-zinc-600 dark:text-zinc-400">
            {tool.steps.map((step) => (
              <li key={step}>{step}</li>
            ))}
          </ol>
        </section>
      )}

      {/* FAQs */}
      <ToolFAQ faqs={tool.faqs} />

      {/* Related Tools */}
      {relatedTools.length > 0 && (
        <section className="mt-12">
          <h2 className="text-lg font-semibold">Related {category?.name}</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {relatedTools.map((rel) => (
              <ToolCard key={rel.slug} tool={rel} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
