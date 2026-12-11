import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useSEO } from '../hooks/useSEO';

export default function NotFoundPage() {
  useSEO({
    title: '404 — Page Not Found',
    description: 'The requested page could not be found on UtilityHub.',
    path: '/404',
  });

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center justify-center px-4 py-24 text-center">
      <p className="font-mono text-sm font-semibold text-brand-600 dark:text-brand-400">404</p>
      <h1 className="mt-2 text-3xl font-bold tracking-tight">Page not found</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        The page or tool link you followed does not exist. Head back home or browse all 53 tools.
      </p>
      <div className="mt-6 flex gap-3">
        <Link to="/" className="btn-primary">
          <ArrowLeft className="h-4 w-4" /> Back Home
        </Link>
        <Link to="/tools" className="btn-secondary">
          All Tools
        </Link>
      </div>
    </div>
  );
}
