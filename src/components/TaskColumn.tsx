import type { ReactNode } from 'react';

interface Props {
  title: string;
  count: number;
  dotClass: string;
  glyph: string;
  glyphClass: string;
  emptyText: string;
  emptyClass: string;
  isEmpty: boolean;
  children: ReactNode;
}

export default function TaskColumn({
  title,
  count,
  dotClass,
  glyph,
  glyphClass,
  emptyText,
  emptyClass,
  isEmpty,
  children,
}: Props) {
  return (
    <section className="flex flex-col lg:min-h-0">
      {/* Sticky below lg, where the page itself scrolls rather than the column. */}
      <div className="bg-screen sticky top-0 z-10 flex items-center gap-2 px-1 pb-3 lg:static">
        <span className={`size-[9px] rounded-full ${dotClass}`} />
        <h2 className="font-display text-ink-strong text-lg font-bold">{title}</h2>
        <span className="text-ink-faint text-xs font-bold">{count}</span>
        <span aria-hidden className={`text-sm ${glyphClass}`}>
          {glyph}
        </span>
      </div>

      <div className="scroll-pond flex flex-col gap-3 px-1 pt-0.5 pb-2 lg:flex-1 lg:overflow-y-auto">
        {children}
        {isEmpty && (
          <div
            className={`rounded-[20px] border-[1.5px] border-dashed px-4 py-[30px] text-center text-[13px] font-semibold ${emptyClass}`}
          >
            {emptyText}
          </div>
        )}
      </div>
    </section>
  );
}
