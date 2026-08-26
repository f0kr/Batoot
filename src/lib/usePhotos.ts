'use client';

import { useCallback, useEffect, useState } from 'react';
import * as api from './api';
import type { Photo, PhotoDraft, PhotoSlotKey } from './types';

/**
 * The taped photo wall. Slots with no row are not an error state — they mean
 * "still showing the built-in duck", so a failed fetch simply leaves the
 * default drawings up rather than blanking the frames.
 */
export function usePhotos() {
  const [photos, setPhotos] = useState<Record<string, Photo>>({});

  useEffect(() => {
    let active = true;
    api
      .listPhotos()
      .then((rows) => {
        if (!active) return;
        setPhotos(Object.fromEntries(rows.map((p) => [p.slot, p])));
      })
      .catch(() => {
        // Decoration only — the drawings stay, and the next load tries again.
      });
    return () => {
      active = false;
    };
  }, []);

  const photoFor = useCallback(
    (slot: PhotoSlotKey): Photo | undefined => photos[slot],
    [photos],
  );

  const savePhoto = useCallback(async (slot: PhotoSlotKey, draft: PhotoDraft) => {
    const saved = await api.savePhoto(slot, draft);
    setPhotos((prev) => ({ ...prev, [slot]: saved }));
  }, []);

  const resetPhoto = useCallback(async (slot: PhotoSlotKey) => {
    await api.resetPhoto(slot);
    setPhotos((prev) => {
      const next = { ...prev };
      delete next[slot];
      return next;
    });
  }, []);

  return { photoFor, savePhoto, resetPhoto };
}
