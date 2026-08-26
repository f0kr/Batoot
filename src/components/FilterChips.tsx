'use client';

import { CATEGORIES } from '@/lib/data';
import type { FilterKey } from '@/lib/types';

interface Props {
  filter: FilterKey;
  onFilter: (key: FilterKey) => void;
}

const CHIPS = [
  { key: 'all' as FilterKey, label: 'All', active: 'border-duck bg-duck-soft text-duck-deep' },
  ...CATEGORIES.map((c) => ({
    key: c.key as FilterKey,
    label: c.label,
    active: c.chipActive,
  })),
];

export default function FilterChips({ filter, onFilter }: Props) {
  return (
    /* Scrolls sideways on narrow screens instead of wrapping to two rows. */
    <div className="scroll-pond -mx-4 flex gap-2 overflow-x-auto px-4 pt-4 pb-4 sm:-mx-6 sm:px-6 md:mx-0 md:flex-wrap md:overflow-visible md:px-0 md:pt-[18px]">
      {CHIPS.map((chip) => {
        const active = filter === chip.key;
        return (
          <button
            key={chip.key}
            type="button"
            aria-pressed={active}
            onClick={() => onFilter(chip.key)}
            className={`shrink-0 cursor-pointer rounded-full border-[1.5px] px-[15px] py-2 text-[13px] font-bold transition ${
              active ? chip.active : 'border-line bg-card text-ink-muted hover:border-line-dash'
            }`}
          >
            {chip.label}
          </button>
        );
      })}
    </div>
  );
}
