'use client';

import { CATEGORIES } from '@/lib/data';
import { PIN_SLOT, type PhotoSlot } from '@/lib/photos';
import type { FilterKey, Photo } from '@/lib/types';
import { useRouter } from 'next/navigation';
import TootieDuck, { DuckMark } from './TootieDuck';
import TapedPhoto from './TapedPhoto';

interface Props {
  filter: FilterKey;
  onFilter: (key: FilterKey) => void;
  countFor: (key: FilterKey) => number;
  completedPct: number;
  /** The photo taped above the progress card; undefined = built-in drawing. */
  pinPhoto: Photo | undefined;
  onCustomisePhoto: (slot: PhotoSlot) => void;
  open: boolean;
  onClose: () => void;
}

const NAV = [
  { key: 'all' as FilterKey, label: 'All tasks', dot: 'bg-duck', active: 'text-duck-link' },
  ...CATEGORIES.map((c) => ({
    key: c.key as FilterKey,
    label: c.label,
    dot: c.dot,
    active: c.navActive,
  })),
];

export default function Sidebar({
  filter,
  onFilter,
  countFor,
  completedPct,
  pinPhoto,
  onCustomisePhoto,
  open,
  onClose,
}: Props) {
  const router = useRouter();

  async function signOut() {
    await fetch('/api/login', { method: 'DELETE' });
    router.replace('/login');
    router.refresh();
  }

  return (
    <aside
      /*
       * Off-canvas drawer below lg, static column at lg and up. `overflow-y-auto`
       * keeps the pinned photo and progress card reachable on short screens.
       */
      className={`bg-rail border-line fixed inset-y-0 left-0 z-40 flex w-[264px] shrink-0 flex-col overflow-y-auto border-r px-4 py-[18px] transition-transform duration-200 lg:static lg:w-[252px] lg:translate-x-0 lg:transition-none ${
        open ? 'translate-x-0' : '-translate-x-full'
      }`}
      aria-hidden={!open ? undefined : undefined}
    >
      <div className="flex items-center gap-2.5 px-1.5 pt-1 pb-5">
        <div className="bg-duck flex size-9 shrink-0 items-center justify-center rounded-xl">
          <DuckMark />
        </div>
        <div className="min-w-0 flex-1">
          <div className="font-display text-ink-heading text-[21px] leading-none font-bold">
            Batoot
          </div>
          <div className="text-ink-faint text-[11px] font-semibold">daily to-dos</div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="text-ink-faint hover:text-ink-strong -mr-1 cursor-pointer px-2 text-xl leading-none font-bold lg:hidden"
        >
          ×
        </button>
      </div>

      <div className="text-ink-faint flex items-center gap-1.5 px-2 pb-2 text-[11px] font-bold tracking-[0.09em]">
        CATEGORIES <span className="text-bubble text-xs tracking-normal">✦</span>
      </div>

      <nav className="flex flex-col gap-1.5">
        {NAV.map((n) => {
          const active = filter === n.key;
          return (
            <button
              key={n.key}
              type="button"
              aria-current={active || undefined}
              onClick={() => onFilter(n.key)}
              className={`flex cursor-pointer items-center gap-2.5 rounded-[14px] px-3 py-2.5 text-left text-sm font-bold transition hover:brightness-[0.97] ${
                active
                  ? 'text-ink-strong bg-card shadow-[0_3px_10px_rgba(150,110,30,0.12)]'
                  : 'text-ink-rail bg-transparent'
              }`}
            >
              <span className={`size-[9px] shrink-0 rounded-full ${n.dot}`} />
              <span className="flex-1">{n.label}</span>
              <span
                className={`text-[11px] font-bold ${active ? n.active : 'text-ink-placeholder'}`}
              >
                {countFor(n.key)}
              </span>
            </button>
          );
        })}
      </nav>

      <div className="min-h-8 flex-1" />

      {/* The one photo that hangs in the rail rather than on the wall strip. */}
      <div className="flex shrink-0 justify-center pt-2 pb-5">
        <TapedPhoto slot={PIN_SLOT} photo={pinPhoto} onCustomise={onCustomisePhoto} />
      </div>

      <div className="bg-card border-line-dash relative shrink-0 rounded-[20px] border-[1.5px] border-dashed px-3.5 py-4 text-center">
        <span aria-hidden className="text-bubble-soft absolute top-2 left-2.5 text-[13px]">
          ✦
        </span>
        <span aria-hidden className="text-bubble-soft absolute top-3.5 right-3 text-[11px]">
          ✧
        </span>
        <div className="animate-bob flex justify-center">
          <TootieDuck />
        </div>
        <div className="text-ink-heading mt-1 text-[13px] font-bold">{completedPct}% complete</div>
        <div
          role="progressbar"
          aria-valuenow={completedPct}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Tasks completed"
          className="bg-track mt-2.5 h-2 overflow-hidden rounded-full"
        >
          <div
            className="bg-duck h-full rounded-full transition-[width] duration-300"
            style={{ width: `${completedPct}%` }}
          />
        </div>
        <div className="text-ink-faint mt-2 text-[11px] font-semibold">
          keep paddling, you got this ♡
        </div>
      </div>

      <button
        type="button"
        onClick={signOut}
        className="text-ink-faint hover:text-ink-strong mt-3 shrink-0 cursor-pointer py-1 text-[11px] font-bold tracking-[0.06em] transition"
      >
        SIGN OUT
      </button>
    </aside>
  );
}
