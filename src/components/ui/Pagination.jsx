import { ChevronLeft, ChevronRight } from "lucide-react";

export default function Pagination({ page, limit, total, onChange }) {
  const pageCount = Math.max(Math.ceil(total / limit), 1);
  const first = total === 0 ? 0 : (page - 1) * limit + 1;
  const last = Math.min(page * limit, total);

  const buttonClass =
    "flex h-8 w-8 items-center justify-center rounded-lg border border-black/10 text-neutral-600 transition hover:bg-black/5 disabled:cursor-not-allowed disabled:opacity-40 dark:border-neutral-800 dark:text-neutral-300 dark:hover:bg-white/5";

  return (
    <div className="flex items-center justify-between gap-3 border-t border-black/10 px-4 py-3 text-sm text-neutral-500 dark:border-neutral-800 dark:text-neutral-400">
      <span>
        {first}-{last} of {total}
      </span>
      <div className="flex items-center gap-2">
        <button
          type="button"
          className={buttonClass}
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
          aria-label="Previous page"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span>
          Page {page} of {pageCount}
        </span>
        <button
          type="button"
          className={buttonClass}
          disabled={page >= pageCount}
          onClick={() => onChange(page + 1)}
          aria-label="Next page"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
