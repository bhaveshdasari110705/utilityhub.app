import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Cpu, Layers } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export default function AboutPage() {
  useSEO({
    title: 'About UtilityHub',
    description:
      'Learn how UtilityHub delivers 53 fast, privacy-first image, PDF, QR code, and developer tools using open-source libraries.',
    path: '/about',
  });

  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8 space-y-10">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">About UtilityHub</h1>
        <p className="mt-3 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
          UtilityHub was built to replace cluttered, ad-heavy single-purpose websites with one
          clean, fast, privacy-respecting workspace. Whether you need to compress a photo, merge a
          report PDF, create a Wi-Fi QR code, or format a JSON payload, every utility is ready in a
          single click.
        </p>
      </div>

      <div className="grid gap-5 md:grid-cols-3">
        <div className="surface-card p-5">
          <ShieldCheck className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          <h2 className="mt-3 text-sm font-semibold">Privacy by Design</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Browser Canvas, pdf-lib, pdfjs-dist, qrcode, and Web Crypto execute directly on your
            device. Optional server processing uses in-memory buffers and does not permanently
            archive private files.
          </p>
        </div>
        <div className="surface-card p-5">
          <Cpu className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          <h2 className="mt-3 text-sm font-semibold">Open-Source Stack</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            Built on React, Vite, Tailwind CSS, Node.js, Express, MongoDB, Sharp, pdf-lib, and
            JSZip—zero paid APIs and zero vendor lock-in.
          </p>
        </div>
        <div className="surface-card p-5">
          <Layers className="h-6 w-6 text-brand-600 dark:text-brand-400" />
          <h2 className="mt-3 text-sm font-semibold">Honest Capabilities</h2>
          <p className="mt-1.5 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
            We clearly document what each tool does—never branding color-tolerance replacement as AI
            or promising lossless PDF compression when rewriting object streams.
          </p>
        </div>
      </div>

      <div className="surface-card flex flex-wrap items-center justify-between gap-4 p-6">
        <div>
          <h2 className="text-base font-semibold">Ready to get started?</h2>
          <p className="text-xs text-zinc-500">Explore all 53 tools right now—no account required.</p>
        </div>
        <Link to="/tools" className="btn-primary">
          Browse All Tools
        </Link>
      </div>
    </div>
  );
}
