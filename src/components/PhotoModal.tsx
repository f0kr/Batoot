'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { discardImage, uploadImage } from '@/lib/api';
import { cropToExact, readDimensions, sameSize, type Dimensions } from '@/lib/image';
import { dimensionLabel, type PhotoSlot } from '@/lib/photos';
import type { Photo, PhotoDraft } from '@/lib/types';
import DuckArt from './DuckArt';

interface Props {
  slot: PhotoSlot;
  /** Undefined while the frame still shows its built-in duck drawing. */
  photo?: Photo;
  onClose: () => void;
  onSave: (draft: PhotoDraft) => Promise<void>;
  onReset: () => Promise<void>;
}

const LABEL = 'text-ink-faint block text-[11px] font-bold tracking-[0.08em]';
const FIELD =
  'border-line bg-field text-ink w-full rounded-[14px] border-[1.5px] px-[13px] py-[11px] text-sm font-semibold outline-none';

export default function PhotoModal({ slot, photo, onClose, onSave, onReset }: Props) {
  const [imageKey, setImageKey] = useState<string | null>(photo?.imageKey ?? null);
  const [imageUrl, setImageUrl] = useState<string | null>(photo?.imageUrl ?? null);
  const [caption, setCaption] = useState(photo?.caption ?? '');
  const [busy, setBusy] = useState<'upload' | 'save' | 'reset' | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** A picked file that is not the frame's size — offered a crop instead. */
  const [oversized, setOversized] = useState<{ file: File; found: Dimensions } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Blobs uploaded during this dialog, so abandoned ones get cleaned up. */
  const uploaded = useRef<Set<string>>(new Set());

  const required = dimensionLabel(slot);

  /** Drops every blob uploaded here except the one that ended up saved. */
  const discardUnsaved = useCallback(async (keep: string | null) => {
    const keys = [...uploaded.current].filter((k) => k !== keep);
    uploaded.current.clear();
    await Promise.all(keys.map(discardImage));
  }, []);

  const close = useCallback(() => {
    void discardUnsaved(photo?.imageKey ?? null);
    onClose();
  }, [discardUnsaved, onClose, photo]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  async function put(file: File) {
    setBusy('upload');
    setError(null);
    try {
      const { key, url } = await uploadImage(file, 'photos');
      uploaded.current.add(key);
      setImageKey(key);
      setImageUrl(url);
      setOversized(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(null);
    }
  }

  /**
   * Only pictures at the frame's exact pixel size go up as-is. Everything else
   * is offered a centre crop rather than rejected outright — a phone photo is
   * never the right size, and silently letting one through is what breaks the
   * wall in the first place.
   */
  async function pick(file: File) {
    setError(null);
    setOversized(null);
    try {
      const found = await readDimensions(file);
      if (sameSize(found, slot.pixels)) {
        await put(file);
      } else {
        setOversized({ file, found });
      }
    } catch (e) {
      setError((e as Error).message);
    }
  }

  async function crop() {
    if (!oversized) return;
    setBusy('upload');
    setError(null);
    try {
      await put(await cropToExact(oversized.file, slot.pixels));
    } catch (e) {
      setError((e as Error).message);
      setBusy(null);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!imageKey || !imageUrl) return;
    setBusy('save');
    setError(null);
    try {
      await onSave({ imageKey, imageUrl, caption: caption.trim() });
      void discardUnsaved(imageKey);
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  async function reset() {
    setBusy('reset');
    setError(null);
    try {
      await onReset();
      void discardUnsaved(null);
    } catch (err) {
      setError((err as Error).message);
      setBusy(null);
    }
  }

  const { width, height } = slot.frame;

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(74,58,30,0.42)] p-0 sm:items-center sm:p-6"
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={`Customise ${slot.label}`}
        className="bg-card scroll-pond max-h-[92dvh] w-full max-w-[460px] overflow-y-auto rounded-t-[28px] px-5 py-6 shadow-[0_24px_60px_rgba(80,58,20,0.3)] sm:max-h-full sm:rounded-[28px] sm:px-[26px]"
      >
        <div className="flex items-center gap-2.5">
          <div className="font-display text-ink-strong flex-1 text-[22px] font-bold">
            {slot.label} ✦
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={close}
            className="text-ink-faint hover:text-ink-strong cursor-pointer text-xl leading-none font-bold"
          >
            ×
          </button>
        </div>

        <p className="text-ink-body mt-1 text-[13px] font-semibold">
          Pictures here are exactly{' '}
          <span className="text-ink-strong font-bold">{required} px</span> — the frame keeps that
          size whatever you hang in it.
        </p>

        <div className="border-line bg-duck-glow mt-4 flex items-center justify-center rounded-[18px] border-[1.5px] border-dashed p-4">
          <div
            style={{ width, height }}
            className="border-line-image bg-duck-wash relative overflow-hidden rounded-[6px] border"
          >
            {imageUrl ? (
              <Image
                src={imageUrl}
                alt="Frame preview"
                fill
                sizes={`${width}px`}
                className="object-cover"
              />
            ) : (
              <DuckArt scene={slot.scene} />
            )}
          </div>
        </div>

        <input
          ref={fileRef}
          type="file"
          accept="image/png,image/jpeg,image/webp"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            e.target.value = '';
            if (file) void pick(file);
          }}
        />

        <button
          type="button"
          disabled={busy !== null}
          onClick={() => fileRef.current?.click()}
          className="border-line-dash bg-field text-ink-muted hover:text-ink-strong mt-4 w-full cursor-pointer rounded-[14px] border-[1.5px] border-dashed px-[13px] py-[11px] text-center text-[13px] font-bold transition disabled:cursor-wait"
        >
          {busy === 'upload' ? 'uploading…' : imageUrl ? '↺ choose a different picture' : '+ choose a picture'}
        </button>

        {oversized && (
          <div className="border-line bg-duck-wash mt-3 rounded-[14px] border-[1.5px] px-3.5 py-3">
            <p className="text-ink-strong text-[13px] font-bold">
              That one is {oversized.found.width} × {oversized.found.height} px
            </p>
            <p className="text-ink-body mt-0.5 text-xs font-semibold">
              This frame takes {required}. Crop it to fit, or pick another.
            </p>
            <div className="mt-2.5 flex gap-2">
              <button
                type="button"
                onClick={crop}
                disabled={busy !== null}
                className="bg-duck hover:bg-duck-deep text-ink-strong cursor-pointer rounded-full px-3.5 py-2 text-xs font-bold transition disabled:cursor-wait"
              >
                Crop to fit
              </button>
              <button
                type="button"
                onClick={() => setOversized(null)}
                className="border-line text-ink-muted hover:text-ink-strong cursor-pointer rounded-full border-[1.5px] px-3.5 py-2 text-xs font-bold transition"
              >
                Never mind
              </button>
            </div>
          </div>
        )}

        <label className={`${LABEL} mt-4 mb-1.5`} htmlFor="photo-caption">
          CAPTION
        </label>
        <input
          id="photo-caption"
          value={caption}
          onChange={(e) => setCaption(e.target.value)}
          maxLength={40}
          placeholder={slot.caption}
          className={FIELD}
        />

        {error && (
          <p className="text-overdue bg-overdue-bg mt-3 rounded-[10px] px-3 py-2 text-xs font-semibold">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-2.5">
          {photo ? (
            <button
              type="button"
              onClick={reset}
              disabled={busy !== null}
              className="border-line text-ink-muted hover:text-ink-strong flex-1 cursor-pointer rounded-full border-[1.5px] p-3 text-center text-sm font-bold transition disabled:cursor-wait"
            >
              {busy === 'reset' ? 'resetting…' : 'Back to the duck'}
            </button>
          ) : (
            <button
              type="button"
              onClick={close}
              className="border-line text-ink-muted hover:text-ink-strong flex-1 cursor-pointer rounded-full border-[1.5px] p-3 text-center text-sm font-bold transition"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={busy !== null || !imageUrl}
            className="bg-duck hover:bg-duck-deep text-ink-strong flex-2 cursor-pointer rounded-full p-3 text-center text-sm font-bold shadow-[0_6px_16px_rgba(232,167,11,0.35)] transition disabled:cursor-not-allowed disabled:opacity-60"
          >
            {busy === 'save' ? 'saving…' : 'Tape it up ✦'}
          </button>
        </div>
      </form>
    </div>
  );
}
