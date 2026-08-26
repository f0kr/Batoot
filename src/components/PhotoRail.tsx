'use client';

import { WALL_SLOTS, type PhotoSlot } from '@/lib/photos';
import type { Photo, PhotoSlotKey } from '@/lib/types';
import TapedPhoto from './TapedPhoto';

interface Props {
  photoFor: (slot: PhotoSlotKey) => Photo | undefined;
  onCustomise: (slot: PhotoSlot) => void;
}

/** The strip of taped photos above the columns. Scrolls sideways on phones. */
export default function PhotoRail({ photoFor, onCustomise }: Props) {
  return (
    <div className="scroll-pond -mx-4 flex items-center gap-5 overflow-x-auto px-4 pt-3 pb-1 sm:-mx-6 sm:px-6 md:mx-0 md:px-0">
      {WALL_SLOTS.map((slot) => (
        <TapedPhoto
          key={slot.key}
          slot={slot}
          photo={photoFor(slot.key)}
          onCustomise={onCustomise}
        />
      ))}

      <p className="text-ink-faint hidden max-w-[190px] shrink-0 text-[11px] font-semibold sm:block">
        tap a photo to swap in your own ✦
      </p>
    </div>
  );
}
