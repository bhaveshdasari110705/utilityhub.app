import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

export default function ToolFAQ({ faqs = [] }) {
  const [openIdx, setOpenIdx] = useState(0);
  if (!faqs.length) return null;

  return (
    <section className="mt-10">
      <h2 className="text-lg font-semibold text-zinc-900 dark:text-zinc-100">
        Frequently Asked Questions
      </h2>
      <div className="mt-4 divide-y divide-zinc-200 rounded-xl border border-zinc-200 bg-white dark:divide-zinc-800 dark:border-zinc-800 dark:bg-zinc-900/60">
        {faqs.map((item, idx) => {
          const isOpen = openIdx === idx;
          return (
            <div key={item.q} className="p-4">
              <button
                type="button"
                onClick={() => setOpenIdx(isOpen ? -1 : idx)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 text-left text-sm font-medium text-zinc-900 dark:text-zinc-100"
              >
                <span>{item.q}</span>
                <ChevronDown
                  className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                />
              </button>
              {isOpen && (
                <p className="mt-2.5 text-sm leading-relaxed text-zinc-600 dark:text-zinc-400">
                  {item.a}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
