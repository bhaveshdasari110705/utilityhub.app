import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useSEO } from '../hooks/useSEO';

export default function PricingPage() {
  const { user } = useAuth();

  useSEO({
    title: 'Pricing & Usage Limits',
    description:
      'Compare UtilityHub Free and Pro plan limits. Every tool stays usable for free without purchasing a subscription.',
    path: '/pricing',
  });

  return (
    <div className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-brand-50 px-3 py-1 text-xs font-medium text-brand-700 dark:bg-brand-950/60 dark:text-brand-300">
          <Sparkles className="h-3.5 w-3.5" />
          Subscription-Ready Architecture
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
          Simple, Transparent Plans
        </h1>
        <p className="mt-3 text-sm text-zinc-600 dark:text-zinc-400">
          All 53 UtilityHub tools work completely free with no paywall. Pro tier configuration is
          built into the platform for future billing integration.
        </p>
      </div>

      <div className="mt-12 grid gap-6 md:grid-cols-2">
        {/* Free Plan */}
        <div className="surface-card flex flex-col justify-between p-7">
          <div>
            <h2 className="text-lg font-semibold">Free</h2>
            <p className="mt-1 text-xs text-zinc-500">Everything you need for daily file and dev work.</p>
            <p className="mt-5 text-4xl font-bold">
              $0 <span className="text-sm font-normal text-zinc-500">/ forever</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
              {[
                'All 53 Image, PDF, QR Code, and Developer tools',
                'Up to 20 MB per uploaded file',
                'Up to 10 files per batch operation',
                '100% private client-side browser processing',
                'Optional account for favourites & recent tools',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <Link to={user ? '/dashboard' : '/register'} className="btn-secondary mt-8 w-full">
            {user ? 'Go to Dashboard' : 'Start Free'}
          </Link>
        </div>

        {/* Pro Plan */}
        <div className="surface-card relative flex flex-col justify-between border-brand-500/70 p-7 ring-1 ring-brand-500/30">
          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Pro</h2>
              <span className="rounded-full bg-brand-600 px-2.5 py-0.5 text-[11px] font-medium text-white">
                Future Billing Ready
              </span>
            </div>
            <p className="mt-1 text-xs text-zinc-500">Higher limits and ad-free workspace for power users.</p>
            <p className="mt-5 text-4xl font-bold">
              $9 <span className="text-sm font-normal text-zinc-500">/ month</span>
            </p>
            <ul className="mt-6 space-y-3 text-sm text-zinc-700 dark:text-zinc-300">
              {[
                'Everything included in Free',
                'Up to 100 MB per uploaded file',
                'Up to 50 files per batch operation',
                'Zero ad slots across all pages',
                'Extended usage history & priority server queue',
              ].map((feat) => (
                <li key={feat} className="flex items-start gap-2.5">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-8 space-y-2">
            <Link to="/contact" className="btn-primary w-full">
              Request Early Access
            </Link>
            <p className="text-center text-[11px] text-zinc-500">
              Payment gateway is intentionally not enabled in this local release. Admins can assign
              Pro status to any account from the Admin Dashboard.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
