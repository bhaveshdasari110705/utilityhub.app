import React from 'react';
import { useSEO } from '../hooks/useSEO';

export default function PrivacyPolicyPage() {
  useSEO({
    title: 'Privacy Policy',
    description: 'How UtilityHub handles files, account details, and local-first processing.',
    path: '/privacy-policy',
  });

  return (
    <article className="mx-auto max-w-3xl px-4 py-14 sm:px-6 lg:px-8 space-y-6">
      <h1 className="text-3xl font-bold tracking-tight">Privacy Policy</h1>
      <p className="text-xs text-zinc-500">Effective Date: December 2026</p>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          1. Local-First File Processing
        </h2>
        <p>
          UtilityHub executes image, PDF, QR code, and developer utilities directly inside your
          browser whenever possible. When you choose optional server-side processing (such as Sharp
          image optimization), uploaded files are processed strictly in RAM buffers and discarded
          immediately after the response is returned.
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          2. Account Data
        </h2>
        <p>
          If you create a UtilityHub account, we store your name, email address, securely hashed
          password (bcrypt), saved favourites, theme preference, and basic tool usage counts (tool
          slug and timestamp only—never file contents).
        </p>
      </section>

      <section className="space-y-2 text-sm leading-relaxed text-zinc-700 dark:text-zinc-300">
        <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
          3. Cookies &amp; Security
        </h2>
        <p>
          Authentication uses signed JWT tokens stored in HTTP-only cookies (with Secure and
          SameSite flags in production). We do not sell user data or load third-party tracking
          brokers.
        </p>
      </section>
    </article>
  );
}
