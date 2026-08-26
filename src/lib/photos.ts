import { PHOTO_SLOT_KEYS } from './schemas';
import type { Photo, PhotoSlotKey } from './types';

/** Which built-in duck drawing fills a slot until the user replaces it. */
export type DuckScene = 'swim' | 'sunny' | 'ducklings' | 'snack';

export interface PhotoSlot {
  key: PhotoSlotKey;
  /** Shown in the customise dialog, and read out to screen readers. */
  label: string;
  scene: DuckScene;
  /** Caption printed under the picture until the user writes their own. */
  caption: string;
  /**
   * The frame's size on screen, in CSS pixels. Fixed rather than fluid: the
   * pictures are decoration taped over a working board, and a picture that can
   * grow is a picture that can shove the board around.
   */
  frame: { width: number; height: number };
  /**
   * The exact size an uploaded picture must be, in image pixels — 2x the frame
   * so it stays crisp on retina screens. Anything else is offered a crop
   * (see cropToExact in src/lib/image.ts) rather than being let through, so a
   * tall phone photo can never stretch its frame.
   */
  pixels: { width: number; height: number };
  /** Taped on slightly crooked, like a real photo wall. */
  tilt: string;
}

export const PHOTO_SLOTS: PhotoSlot[] = [
  {
    key: 'pin',
    label: 'Sidebar pin',
    scene: 'swim',
    caption: 'pond day ✦',
    frame: { width: 190, height: 152 },
    pixels: { width: 380, height: 304 },
    tilt: '-rotate-2',
  },
  {
    key: 'wall-1',
    label: 'Wall photo 1',
    scene: 'sunny',
    caption: 'morning swim',
    frame: { width: 128, height: 96 },
    pixels: { width: 256, height: 192 },
    tilt: '-rotate-3',
  },
  {
    key: 'wall-2',
    label: 'Wall photo 2',
    scene: 'ducklings',
    caption: 'the whole crew',
    frame: { width: 128, height: 96 },
    pixels: { width: 256, height: 192 },
    tilt: 'rotate-2',
  },
  {
    key: 'wall-3',
    label: 'Wall photo 3',
    scene: 'snack',
    caption: 'snack o’clock',
    frame: { width: 128, height: 96 },
    pixels: { width: 256, height: 192 },
    tilt: '-rotate-1',
  },
];

export const PHOTO_SLOT_BY_KEY = Object.fromEntries(
  PHOTO_SLOTS.map((s) => [s.key, s]),
) as Record<PhotoSlotKey, PhotoSlot>;

/** The strip above the board — everything except the one pinned in the sidebar. */
export const WALL_SLOTS = PHOTO_SLOTS.filter((s) => s.key !== 'pin');

export const PIN_SLOT = PHOTO_SLOT_BY_KEY.pin;

export function isPhotoSlot(key: string): key is PhotoSlotKey {
  return (PHOTO_SLOT_KEYS as readonly string[]).includes(key);
}

/** `380 × 304` — the size line shown in the customise dialog. */
export function dimensionLabel(slot: PhotoSlot): string {
  return `${slot.pixels.width} × ${slot.pixels.height}`;
}

/** The caption actually printed: the user's, or the slot's own if they left it blank. */
export function captionFor(slot: PhotoSlot, photo: Photo | undefined): string {
  return photo?.caption?.trim() || slot.caption;
}
