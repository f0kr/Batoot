'use client';

import { categoryFor } from '@/lib/data';
import type { Task } from '@/lib/types';
import { cardActivation, stopCardClick } from './cardInteraction';

interface Props {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export default function DoneCard({ task, onToggle, onDelete, onEdit }: Props) {
  const cat = categoryFor(task.cat);

  return (
    <article
      {...cardActivation(() => onEdit(task))}
      aria-label={`Edit ${task.title}`}
      className="bg-pond-surface border-pond-line hover:border-pond-ink-soft cursor-pointer rounded-[20px] border-[1.5px] px-[15px] py-3.5 transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edb327]"
    >
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${cat.badge}`}>
          {cat.label}
        </span>
        <span className="text-pond-ink-soft bg-pond-wash rounded-full px-[9px] py-1 text-[11px] font-bold">
          {task.type}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          aria-label={`Delete ${task.title}`}
          {...stopCardClick}
          onClick={(e) => {
            e.stopPropagation();
            onDelete(task.id);
          }}
          className="text-pond-x hover:text-duck cursor-pointer text-[15px] leading-none font-bold transition"
        >
          ×
        </button>
      </div>

      <h3 className="text-pond-ink mt-[9px] text-[15px] leading-[1.3] font-bold line-through">
        {task.title}
      </h3>
      {task.desc && (
        <p className="text-pond-ink-faint mt-[3px] text-xs leading-[1.4] font-medium">
          {task.desc}
        </p>
      )}

      <div className="mt-[11px] flex items-center gap-2">
        <span className="text-pond bg-pond-chip rounded-full px-2.5 py-1.5 text-[11px] font-bold">
          ✓ completed
        </span>
        <span className="flex-1" />
        <button
          type="button"
          {...stopCardClick}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          className="text-pond-ink-soft border-pond-line-soft bg-card hover:text-ink-strong hover:border-line-dash cursor-pointer rounded-full border-[1.5px] px-3 py-1.5 text-xs font-bold transition"
        >
          Undo
        </button>
      </div>
    </article>
  );
}
