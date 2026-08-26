'use client';

import Image from 'next/image';
import { captionFor, type PhotoSlot } from '@/lib/photos';
import type { Photo } from '@/lib/types';
import { cardActivation } from './cardInteraction';
import DuckArt from './DuckArt';

interface Props {
  slot: PhotoSlot;
  /** Undefined while the frame still shows its built-in duck drawing. */
  photo: Photo | undefined;
  onCustomise: (slot: PhotoSlot) => void;
}

/**
 * One picture taped to the wall.
 *
 * The picture box is sized from the slot in raw pixels, never from its
 * contents, so a swapped-in photo cannot push the board around — uploads are
 * held to the same pixel size (see src/lib/image.ts) and the box crops
 * anything that still disagrees.
 */
export default function TapedPhoto({ slot, photo, onCustomise }: Props) {
  const { width, height } = slot.frame;
  const caption = captionFor(slot, photo);

  return (
    <div className={`relative shrink-0 ${slot.tilt}`}>
      <div
        {...cardActivation(() => onCustomise(slot))}
        aria-label={`Customise ${slot.label}`}
        title={`Customise ${slot.label}`}
        className="group bg-card border-line block cursor-pointer rounded-[8px] border-[1.5px] p-2 pb-1.5 shadow-[0_6px_16px_rgba(150,110,30,0.14)] transition hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#edb327]"
      >
        <div
          style={{ width, height }}
          className="border-line-image bg-duck-wash relative overflow-hidden rounded-[4px] border"
        >
          {photo?.imageUrl ? (
            <Image
              src={photo.imageUrl}
              alt={caption}
              fill
              sizes={`${width}px`}
              className="object-cover"
            />
          ) : (
            <DuckArt scene={slot.scene} />
          )}

          <span className="bg-scrim/45 pointer-events-none absolute inset-0 flex items-center justify-center text-[11px] font-bold text-white opacity-0 transition group-hover:opacity-100">
            change ✎
          </span>
        </div>

        <div
          style={{ width }}
          className="font-display text-ink-muted truncate pt-1.5 text-center text-[11px] font-semibold"
        >
          {caption}
        </div>
      </div>

      {/* Washi tape, one strip per top corner. */}
      <span
        aria-hidden
        className="tape absolute -top-2 left-3 h-4 w-11 rotate-[-8deg] rounded-[2px]"
      />
      <span
        aria-hidden
        className="tape absolute -top-2.5 right-2 h-4 w-10 rotate-[7deg] rounded-[2px]"
      />
    </div>
  );
}
