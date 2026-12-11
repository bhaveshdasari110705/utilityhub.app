import React from 'react';
import { useSEO } from '../hooks/useSEO';

export default function TermsPage() {
  useSEO({
    title: 'Terms and Conditions',
    description: 'Terms governing the use of UtilityHub tools and accounts.',
    path: '/terms',
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Terms and Conditions</h1>
      <p className="text-xs text-zinc-500">Effective Date: December 2026</p>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          1. Acceptable Use
        </h2>
        <p>
          You may use UtilityHub’s image, PDF, QR code, and developer utilities for personal,
          educational, and commercial workflows. Do not attempt to abuse server rate limits, upload
          malicious payloads, or probe unauthorized administrative endpoints.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          2. File Responsibility &amp; Backups
        </h2>
        <p>
          Always keep backups of your original files. UtilityHub provides tools on an &ldquo;as-is&rdquo;
          basis and does not archive or recover processed documents.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          3. Accounts &amp; Plan Limits
        </h2>
        <p>
          Free accounts include full access to core utilities subject to documented file-size and
          rate limits. Administrators may suspend accounts that violate platform security rules.
        </p>
      </section>
    </article>
  );
}
