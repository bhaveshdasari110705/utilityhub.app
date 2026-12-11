import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

/**
 * Monetisation-ready ad placement container.
 * - Never renders fake advertisements or fake revenue metrics.
 * - Automatically hides for Pro subscribers or when ads are disabled in Admin Site Settings.
 */
export default function AdSlot({ slotId = 'inline-banner', className = '' }) {
  const { user, siteConfig } = useAuth();
  const adsEnabled = Boolean(siteConfig?.site?.adsEnabled);

  if (!adsEnabled || user?.plan === 'pro') {
    return null;
  }

  return (
    <aside
      aria-label="Sponsor placement slot"
      data-ad-slot={slotId}
      className={`rounded-xl border border-dashed border-zinc-300/90 bg-zinc-50/70 px-4 py-3 text-center text-xs text-zinc-500 dark:border-zinc-800 dark:bg-zinc-900/40 dark:text-zinc-400 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[11px] uppercase tracking-wider text-zinc-400">
          Ad Slot Ready ({slotId})
        </span>
        <Link
          to="/pricing"
          className="font-medium text-brand-600 hover:underline dark:text-brand-400"
        >
          Go Ad-Free with Pro
        </Link>
      </div>
    </aside>
  );
}
