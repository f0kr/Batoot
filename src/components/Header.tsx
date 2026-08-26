'use client';

import { longDate } from '@/lib/date';

interface Props {
  query: string;
  onQuery: (value: string) => void;
  remaining: number;
  onNew: () => void;
  onMenu: () => void;
}

export default function Header({ query, onQuery, remaining, onNew, onMenu }: Props) {
  return (
    <div className="flex flex-wrap items-center gap-3 sm:items-end sm:gap-4">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open menu"
        className="border-line bg-card text-ink-strong flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full border-[1.5px] text-base lg:hidden"
      >
        ☰
      </button>

      <div className="min-w-0 flex-1">
        <h1 className="font-display text-ink-strong flex items-center gap-[9px] text-2xl leading-[1.1] font-bold sm:text-3xl">
          My Tasks <span className="text-bubble-mid text-base sm:text-[19px]">✦</span>
        </h1>
        <p className="text-ink-muted mt-0.5 truncate text-xs font-semibold sm:text-[13px]">
          {longDate()} · {remaining} left to do
        </p>
      </div>

      {/* New Task sits beside the title on small screens; search drops to its own row. */}
      <button
        type="button"
        onClick={onNew}
        className="bg-duck hover:bg-duck-deep order-3 flex h-11 shrink-0 cursor-pointer items-center gap-2 rounded-full px-4 text-sm font-bold text-ink-strong shadow-[0_6px_16px_rgba(232,167,11,0.35)] transition sm:order-none sm:px-5"
      >
        <span aria-hidden className="text-[17px] leading-none">
          +
        </span>
        <span className="hidden xs:inline sm:inline">New Task</span>
      </button>

      <div className="bg-card border-line order-2 flex h-11 w-full items-center gap-2 rounded-full border-[1.5px] px-3.5 sm:order-none sm:w-[250px]">
        <span aria-hidden className="text-search-icon text-[15px]">
          ⌕
        </span>
        <input
          type="search"
          aria-label="Search tasks"
          value={query}
          onChange={(e) => onQuery(e.target.value)}
          placeholder="Search tasks…"
          className="text-ink-strong w-full min-w-0 border-0 bg-transparent p-0 text-sm font-semibold outline-none [&::-webkit-search-cancel-button]:hidden"
        />
        {query.length > 0 && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => onQuery('')}
            className="text-ink-faint hover:text-duck cursor-pointer text-sm leading-none font-bold"
          >
            ×
          </button>
        )}
      </div>
    </div>
  );
}
