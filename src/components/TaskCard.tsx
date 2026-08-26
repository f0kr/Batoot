'use client';

import Image from 'next/image';
import { categoryFor } from '@/lib/data';
import { dueState } from '@/lib/date';
import type { Task } from '@/lib/types';
import { cardActivation, stopCardClick } from './cardInteraction';

interface Props {
  task: Task;
  today: string;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
  onEdit: (task: Task) => void;
}

export default function TaskCard({ task, today, onToggle, onDelete, onEdit }: Props) {
  const cat = categoryFor(task.cat);
  const { overdue, dueToday, label } = dueState(task.due, task.done, today);

  const dueClass = overdue
    ? 'text-overdue bg-overdue-bg'
    : dueToday
      ? 'text-duck-deep bg-duck-tint'
      : 'text-ink-muted bg-due-bg';

  return (
    <article
      {...cardActivation(() => onEdit(task))}
      aria-label={`Edit ${task.title}`}
      className="bg-card border-line-soft hover:border-line-dash cursor-pointer rounded-[20px] border-[1.5px] px-[15px] py-3.5 shadow-[0_3px_10px_rgba(150,110,30,0.07)] transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edb327]"
    >
      <div className="flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${cat.badge}`}>
          {cat.label}
        </span>
        <span className="text-ink-muted bg-duck-wash rounded-full px-[9px] py-1 text-[11px] font-bold">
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
          className="text-ink-x hover:text-duck cursor-pointer text-[15px] leading-none font-bold transition"
        >
          ×
        </button>
      </div>

      <h3 className="text-ink mt-[9px] text-base leading-[1.3] font-bold">{task.title}</h3>
      {task.desc && (
        <p className="text-ink-body mt-1 text-[13px] leading-[1.45] font-medium text-pretty">
          {task.desc}
        </p>
      )}

      {task.imageUrl && (
        <div className="border-line-image relative mt-2.5 h-[78px] overflow-hidden rounded-[14px] border">
          <Image
            src={task.imageUrl}
            alt={`Attachment for ${task.title}`}
            fill
            sizes="260px"
            className="object-cover"
          />
        </div>
      )}

      {task.link && (
        <a
          href={task.link}
          target="_blank"
          rel="noopener noreferrer"
          {...stopCardClick}
          className="text-duck-link bg-duck-glow mt-[9px] flex items-center gap-1.5 overflow-hidden rounded-[10px] px-2.5 py-[7px] text-xs font-bold hover:underline"
        >
          <span aria-hidden>⇗</span>
          <span className="truncate">{task.link}</span>
        </a>
      )}

      <div className="mt-3 flex items-center gap-2">
        <span className={`rounded-full px-2.5 py-1.5 text-[11px] font-bold ${dueClass}`}>
          ◷ {label}
        </span>
        <span className="flex-1" />
        <button
          type="button"
          {...stopCardClick}
          onClick={(e) => {
            e.stopPropagation();
            onToggle(task.id);
          }}
          className="bg-pond hover:bg-pond-hover cursor-pointer rounded-full px-3.5 py-[7px] text-xs font-bold text-white transition"
        >
          Done ✓
        </button>
      </div>
    </article>
  );
}
