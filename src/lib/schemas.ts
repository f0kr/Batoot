import { z } from 'zod';

export const CATEGORY_KEYS = ['do', 'important', 'delegate', 'delete'] as const;
export const TASK_TYPES = ['Study', 'Personal', 'Home', 'Work', 'Health', 'Fun'] as const;

/**
 * The taped photo frames, in the order they appear. `pin` hangs in the
 * sidebar; the `wall-*` three are the strip above the columns. The rich
 * per-slot config (size, tilt, default drawing) lives in src/lib/photos.ts —
 * only the keys are here, so the schemas stay free of UI concerns.
 */
export const PHOTO_SLOT_KEYS = ['pin', 'wall-1', 'wall-2', 'wall-3'] as const;

/** Where an upload lands in the bucket. One prefix per kind of image. */
export const UPLOAD_FOLDERS = ['tasks', 'photos'] as const;

export const categorySchema = z.enum(CATEGORY_KEYS);

/** `YYYY-MM-DD`, or "" meaning no deadline. */
export const dueSchema = z
  .string()
  .regex(/^(\d{4}-\d{2}-\d{2})?$/, 'Deadline must be YYYY-MM-DD or empty');

/**
 * Field validators WITHOUT defaults.
 *
 * Defaults are deliberately kept out of this base: `.partial()` does not strip
 * `.default()`, so a partial PATCH built from a defaulted schema would re-apply
 * every default and blank out fields the request never mentioned. Create adds
 * defaults on top; update uses these bare validators.
 */
const taskFields = {
  title: z.string().trim().min(1, 'Give the task a name').max(200),
  desc: z.string().trim().max(2000),
  type: z.enum(TASK_TYPES),
  due: dueSchema,
  cat: categorySchema,
  link: z.union([z.url(), z.literal('')]),
  imageKey: z.string().max(300).nullable(),
  imageUrl: z.union([z.url(), z.literal('')]).nullable(),
};

export const createTaskSchema = z.object({
  title: taskFields.title,
  desc: taskFields.desc.default(''),
  type: taskFields.type.default('Study'),
  due: taskFields.due.default(''),
  cat: taskFields.cat.default('do'),
  link: taskFields.link.default(''),
  imageKey: taskFields.imageKey.default(null),
  imageUrl: taskFields.imageUrl.default(null),
});

/** Every field optional, no defaults applied. PATCH also accepts `done`. */
export const updateTaskSchema = z
  .object(taskFields)
  .partial()
  .extend({ done: z.boolean().optional() })
  .refine((v) => Object.keys(v).length > 0, { message: 'No fields to update' });

export const photoSlotSchema = z.enum(PHOTO_SLOT_KEYS);

/**
 * A customised frame. The whole picture is replaced at once (PUT, not PATCH),
 * because a half-set photo — a key with no URL — has no meaning.
 */
export const savePhotoSchema = z.object({
  imageKey: z.string().min(1).max(300),
  imageUrl: z.url(),
  caption: z.string().trim().max(40).default(''),
});

export const uploadRequestSchema = z.object({
  filename: z.string().min(1).max(200),
  contentType: z
    .string()
    .regex(/^image\/(png|jpeg|jpg|webp|gif|avif)$/, 'Only image uploads are allowed'),
  size: z
    .number()
    .int()
    .positive()
    .max(5 * 1024 * 1024, 'Images must be 5 MB or smaller'),
  folder: z.enum(UPLOAD_FOLDERS).default('tasks'),
});

export type CreateTaskInput = z.infer<typeof createTaskSchema>;
export type UpdateTaskInput = z.infer<typeof updateTaskSchema>;
export type SavePhotoInput = z.infer<typeof savePhotoSchema>;
export type UploadRequest = z.infer<typeof uploadRequestSchema>;
