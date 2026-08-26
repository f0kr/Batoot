import type { CATEGORY_KEYS, PHOTO_SLOT_KEYS, UPLOAD_FOLDERS } from './schemas';

export type CategoryKey = (typeof CATEGORY_KEYS)[number];

/** 'all' is the pseudo-filter meaning "no category filter". */
export type FilterKey = 'all' | CategoryKey;

/** Identifies one taped frame. */
export type PhotoSlotKey = (typeof PHOTO_SLOT_KEYS)[number];

export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

/** A task as it arrives over JSON — Prisma's DateTime fields serialize to strings. */
export interface Task {
  id: string;
  title: string;
  desc: string;
  type: string;
  /** ISO `YYYY-MM-DD`, or "" for no deadline. */
  due: string;
  cat: CategoryKey;
  link: string;
  done: boolean;
  imageKey: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
}

/** What the New Task form collects, before the server assigns an id. */
export interface TaskDraft {
  title: string;
  desc: string;
  type: string;
  due: string;
  cat: CategoryKey;
  link: string;
  imageKey: string | null;
  imageUrl: string | null;
}

/** A customised frame. Slots with no row keep their built-in duck drawing. */
export interface Photo {
  slot: PhotoSlotKey;
  imageKey: string | null;
  imageUrl: string | null;
  caption: string;
  createdAt: string;
  updatedAt: string;
}

/** What the customise dialog sends back. */
export interface PhotoDraft {
  imageKey: string;
  imageUrl: string;
  caption: string;
}
