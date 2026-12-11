import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingSpinner({ label = 'Processing...' }) {
  return (
    <div className="flex items-center justify-center gap-2.5 py-8 text-sm text-zinc-600 dark:text-zinc-400">
      <Loader2 className="h-5 w-5 animate-spin text-brand-600 dark:text-brand-400" />
      <span>{label}</span>
    </div>
  );
}
