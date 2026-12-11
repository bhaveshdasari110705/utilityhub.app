import React from 'react';
import { Link } from 'react-router-dom';
import * as Icons from 'lucide-react';
import { Star, ArrowUpRight } from 'lucide-react';
import { TOOL_CATEGORIES } from '../../data/toolsRegistry';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';

export default function ToolCard({ tool }) {
  const { user, toggleFavourite } = useAuth();
  const { toast } = useToast();
  const IconComp = Icons[tool.icon] || Icons.Wrench;
  const cat = TOOL_CATEGORIES.find((c) => c.id === tool.category);
  const isFav = Boolean(user?.favourites?.includes(tool.slug));

  const handleFav = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Sign in to save favourite tools to your dashboard.');
      return;
    }
    try {
      const added = await toggleFavourite(tool.slug);
      toast.success(added ? `Added ${tool.name} to favourites.` : `Removed ${tool.name} from favourites.`);
    } catch {
      toast.error('Could not update favourites.');
    }
  };

  return (
    <Link
      to={`/tools/${tool.slug}`}
      className="group relative flex flex-col justify-between rounded-xl border border-zinc-200/80 bg-white p-5 transition duration-200 hover:-translate-y-0.5 hover:border-brand-300 hover:shadow-md dark:border-zinc-800/80 dark:bg-zinc-900/70 dark:hover:border-brand-700/80"
    >
      <div>
        <div className="mb-3 flex items-start justify-between gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-zinc-100 text-zinc-700 transition group-hover:bg-brand-600 group-hover:text-white dark:bg-zinc-800 dark:text-zinc-300 dark:group-hover:bg-brand-500">
            <IconComp className="h-5 w-5" />
          </div>
          <button
            type="button"
            onClick={handleFav}
            aria-label={isFav ? `Remove ${tool.name} from favourites` : `Add ${tool.name} to favourites`}
            className={`rounded-md p-1.5 transition ${
              isFav
                ? 'text-amber-500 hover:bg-amber-50 dark:hover:bg-amber-950/50'
                : 'text-zinc-400 hover:bg-zinc-100 hover:text-zinc-700 dark:hover:bg-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Star className={`h-4 w-4 ${isFav ? 'fill-current' : ''}`} />
          </button>
        </div>

        <h3 className="text-sm font-semibold text-zinc-900 transition group-hover:text-brand-600 dark:text-zinc-100 dark:group-hover:text-brand-400">
          {tool.name}
        </h3>
        <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          {tool.shortDesc}
        </p>
      </div>

      <div className="mt-4 flex items-center justify-between pt-3 border-t border-zinc-100 dark:border-zinc-800/80">
        {cat && (
          <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-medium ${cat.badgeBg}`}>
            {cat.shortName}
          </span>
        )}
        <span className="inline-flex items-center gap-1 text-xs font-medium text-zinc-500 transition group-hover:text-brand-600 dark:text-zinc-400 dark:group-hover:text-brand-400">
          Open
          <ArrowUpRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
