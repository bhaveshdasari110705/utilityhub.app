import React from 'react';
import { Link } from 'react-router-dom';
import { Grid2x2 } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-zinc-200 bg-white dark:border-zinc-800/80 dark:bg-zinc-950">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="flex items-center gap-2">
              <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-brand-600 text-white">
                <Grid2x2 className="h-4 w-4" />
              </span>
              <span className="text-sm font-bold text-zinc-900 dark:text-white">UtilityHub</span>
            </Link>
            <p className="mt-3 text-xs leading-relaxed text-zinc-500 dark:text-zinc-400">
              53 everyday image, PDF, QR code, and developer utilities built for speed and privacy—no
              paid third-party APIs required.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Tool Categories
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><Link to="/image-tools" className="hover:text-brand-600">Image Tools</Link></li>
              <li><Link to="/pdf-tools" className="hover:text-brand-600">PDF Tools</Link></li>
              <li><Link to="/qr-tools" className="hover:text-brand-600">QR Code Tools</Link></li>
              <li><Link to="/developer-tools" className="hover:text-brand-600">Developer Tools</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><Link to="/tools" className="hover:text-brand-600">All 53 Tools</Link></li>
              <li><Link to="/pricing" className="hover:text-brand-600">Pricing &amp; Limits</Link></li>
              <li><Link to="/about" className="hover:text-brand-600">About UtilityHub</Link></li>
              <li><Link to="/contact" className="hover:text-brand-600">Contact</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-900 dark:text-zinc-200">
              Legal &amp; Account
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-zinc-600 dark:text-zinc-400">
              <li><Link to="/privacy-policy" className="hover:text-brand-600">Privacy Policy</Link></li>
              <li><Link to="/terms" className="hover:text-brand-600">Terms &amp; Conditions</Link></li>
              <li><Link to="/dashboard" className="hover:text-brand-600">User Dashboard</Link></li>
              <li><Link to="/login" className="hover:text-brand-600">Sign In</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-3 border-t border-zinc-200 pt-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-500 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} UtilityHub. All rights reserved.</p>
          <p>Local-first MERN utility platform.</p>
        </div>
      </div>
    </footer>
  );
}
