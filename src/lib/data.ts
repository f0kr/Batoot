import { TASK_TYPES } from './schemas';
import type { CategoryKey, TaskDraft } from './types';

export const TYPES = TASK_TYPES;

export interface Category {
  key: CategoryKey;
  label: string;
  /** Solid dot in the sidebar / chip border when active. */
  dot: string;
  /** Chip and badge styling. Written out in full so Tailwind's scanner sees them. */
  badge: string;
  chipActive: string;
  pickerActive: string;
  navActive: string;
}

export const CATEGORIES: Category[] = [
  {
    key: 'do',
    label: 'Do',
    dot: 'bg-cat-do',
    badge: 'text-cat-do bg-cat-do-bg',
    chipActive: 'border-cat-do bg-cat-do-bg text-cat-do',
    pickerActive: 'border-cat-do bg-cat-do-bg text-cat-do',
    navActive: 'text-cat-do',
  },
  {
    key: 'important',
    label: 'Important',
    dot: 'bg-cat-important',
    badge: 'text-cat-important bg-cat-important-bg',
    chipActive: 'border-cat-important bg-cat-important-bg text-cat-important',
    pickerActive: 'border-cat-important bg-cat-important-bg text-cat-important',
    navActive: 'text-cat-important',
  },
  {
    key: 'delegate',
    label: 'Delegate',
    dot: 'bg-cat-delegate',
    badge: 'text-cat-delegate bg-cat-delegate-bg',
    chipActive: 'border-cat-delegate bg-cat-delegate-bg text-cat-delegate',
    pickerActive: 'border-cat-delegate bg-cat-delegate-bg text-cat-delegate',
    navActive: 'text-cat-delegate',
  },
  {
    key: 'delete',
    label: 'Delete',
    dot: 'bg-cat-delete',
    badge: 'text-cat-delete bg-cat-delete-bg',
    chipActive: 'border-cat-delete bg-cat-delete-bg text-cat-delete',
    pickerActive: 'border-cat-delete bg-cat-delete-bg text-cat-delete',
    navActive: 'text-cat-delete',
  },
];

export const CATEGORY_BY_KEY = Object.fromEntries(
  CATEGORIES.map((c) => [c.key, c]),
) as Record<CategoryKey, Category>;

export function categoryFor(key: string): Category {
  return CATEGORY_BY_KEY[key as CategoryKey] ?? CATEGORIES[0];
}

export const EMPTY_DRAFT: TaskDraft = {
  title: '',
  desc: '',
  type: 'Study',
  due: '',
  cat: 'do',
  link: '',
  imageKey: null,
  imageUrl: null,
};
