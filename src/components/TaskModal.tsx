'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { discardImage, uploadImage } from '@/lib/api';
import { CATEGORIES, EMPTY_DRAFT, TYPES } from '@/lib/data';
import type { CategoryKey, Task, TaskDraft } from '@/lib/types';

interface Props {
  /** Omitted for a new task; supplied to edit an existing one. */
  task?: Task;
  onClose: () => void;
  onSave: (draft: TaskDraft) => Promise<void>;
}

function draftFrom(task: Task): TaskDraft {
  return {
    title: task.title,
    desc: task.desc,
    type: task.type,
    due: task.due,
    cat: task.cat,
    link: task.link,
    imageKey: task.imageKey,
    imageUrl: task.imageUrl,
  };
}

const LABEL = 'text-ink-faint block text-[11px] font-bold tracking-[0.08em]';
const FIELD =
  'border-line bg-field text-ink w-full rounded-[14px] border-[1.5px] px-[13px] py-[11px] text-sm font-semibold outline-none';

export default function TaskModal({ task, onClose, onSave }: Props) {
  const editing = task !== undefined;
  const [draft, setDraft] = useState<TaskDraft>(task ? draftFrom(task) : EMPTY_DRAFT);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const titleRef = useRef<HTMLInputElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Blobs uploaded during this modal session, so abandoned ones get cleaned up. */
  const uploaded = useRef<Set<string>>(new Set());

  /**
   * Drops every blob uploaded here except the one that ended up saved. The
   * server refuses to delete anything a task references, so this is safe even
   * if `keep` is wrong.
   */
  const discardUnsaved = useCallback(async (keep: string | null) => {
    const keys = [...uploaded.current].filter((k) => k !== keep);
    uploaded.current.clear();
    await Promise.all(keys.map(discardImage));
  }, []);

  const close = useCallback(() => {
    void discardUnsaved(task?.imageKey ?? null);
    onClose();
  }, [discardUnsaved, onClose, task]);

  const set = <K extends keyof TaskDraft>(key: K, value: TaskDraft[K]) =>
    setDraft((d) => ({ ...d, [key]: value }));

  useEffect(() => {
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [close]);

  async function pickImage(file: File) {
    setError(null);
    setUploading(true);
    try {
      const { key, url } = await uploadImage(file);
      uploaded.current.add(key);
      setDraft((d) => ({ ...d, imageKey: key, imageUrl: url }));
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setUploading(false);
    }
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (!draft.title.trim()) {
      titleRef.current?.focus();
      return;
    }
    setSaving(true);
    setError(null);
    try {
      await onSave(draft);
      void discardUnsaved(draft.imageKey);
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <div
      onMouseDown={(e) => e.target === e.currentTarget && close()}
      className="fixed inset-0 z-50 flex items-end justify-center bg-[rgba(74,58,30,0.42)] p-0 sm:items-center sm:p-6"
    >
      <form
        onSubmit={submit}
        role="dialog"
        aria-modal="true"
        aria-label={editing ? 'Edit task' : 'New task'}
        className="bg-card scroll-pond max-h-[92dvh] w-full max-w-[560px] overflow-y-auto rounded-t-[28px] px-5 py-6 shadow-[0_24px_60px_rgba(80,58,20,0.3)] sm:max-h-full sm:rounded-[28px] sm:px-[26px]"
      >
        <div className="flex items-center gap-2.5">
          <div className="font-display text-ink-strong flex-1 text-[22px] font-bold">
            {editing ? 'Edit Task' : 'New Task'} ✦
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

        <label className={`${LABEL} mt-[18px] mb-1.5`} htmlFor="task-title">
          TASK NAME
        </label>
        <input
          id="task-title"
          ref={titleRef}
          value={draft.title}
          onChange={(e) => set('title', e.target.value)}
          placeholder="e.g. Finish biology report"
          className={FIELD}
        />

        <label className={`${LABEL} mt-4 mb-1.5`} htmlFor="task-desc">
          DESCRIPTION
        </label>
        <textarea
          id="task-desc"
          value={draft.desc}
          onChange={(e) => set('desc', e.target.value)}
          rows={2}
          placeholder="A little more detail…"
          className={`${FIELD} resize-none font-medium`}
        />

        <div className="mt-4 grid grid-cols-1 gap-3.5 xs:grid-cols-2 sm:grid-cols-2">
          <div>
            <label className={`${LABEL} mb-1.5`} htmlFor="task-type">
              TASK TYPE
            </label>
            <select
              id="task-type"
              value={draft.type}
              onChange={(e) => set('type', e.target.value)}
              className={FIELD}
            >
              {TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className={`${LABEL} mb-1.5`} htmlFor="task-due">
              DEADLINE
            </label>
            <input
              id="task-due"
              type="date"
              value={draft.due}
              onChange={(e) => set('due', e.target.value)}
              className={FIELD}
            />
          </div>
        </div>

        <div className={`${LABEL} mt-4 mb-1.5`}>CATEGORY</div>
        <div className="grid grid-cols-2 gap-2 xs:grid-cols-4">
          {CATEGORIES.map((c) => {
            const active = draft.cat === c.key;
            return (
              <button
                key={c.key}
                type="button"
                aria-pressed={active}
                onClick={() => set('cat', c.key as CategoryKey)}
                className={`cursor-pointer rounded-[14px] border-[1.5px] px-1 py-2.5 text-center text-[13px] font-bold transition ${
                  active ? c.pickerActive : 'border-line bg-field text-ink-muted'
                }`}
              >
                {c.label}
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 gap-3.5 xs:grid-cols-2 sm:grid-cols-2">
          <div>
            <label className={`${LABEL} mb-1.5`} htmlFor="task-link">
              LINK
            </label>
            <input
              id="task-link"
              value={draft.link}
              onChange={(e) => set('link', e.target.value)}
              placeholder="https://…"
              className={`${FIELD} text-[13px]`}
            />
          </div>
          <div>
            <div className={`${LABEL} mb-1.5`}>IMAGE</div>
            <input
              ref={fileRef}
              type="file"
              accept="image/png,image/jpeg,image/webp,image/gif,image/avif"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void pickImage(file);
              }}
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileRef.current?.click()}
              className={`w-full cursor-pointer rounded-[14px] border-[1.5px] px-[13px] py-[11px] text-center text-[13px] font-bold transition disabled:cursor-wait ${
                draft.imageUrl
                  ? 'border-duck bg-duck-tint text-duck-deep border-solid'
                  : 'border-line-dash bg-field text-ink-faint border-dashed'
              }`}
            >
              {uploading ? 'uploading…' : draft.imageUrl ? '✓ image attached' : '+ attach image'}
            </button>
          </div>
        </div>

        {draft.imageUrl && (
          <div className="border-line-image relative mt-3 h-24 overflow-hidden rounded-[14px] border">
            <Image src={draft.imageUrl} alt="Attachment preview" fill sizes="510px" className="object-cover" />
            <button
              type="button"
              onClick={() => setDraft((d) => ({ ...d, imageKey: null, imageUrl: null }))}
              className="text-ink-faint hover:text-duck bg-card/90 absolute top-2 right-2 cursor-pointer rounded-full px-2 py-0.5 text-sm font-bold"
            >
              remove
            </button>
          </div>
        )}

        {error && (
          <p className="text-overdue bg-overdue-bg mt-3 rounded-[10px] px-3 py-2 text-xs font-semibold">
            {error}
          </p>
        )}

        <div className="mt-6 flex gap-2.5">
          <button
            type="button"
            onClick={close}
            className="border-line text-ink-muted hover:text-ink-strong flex-1 cursor-pointer rounded-full border-[1.5px] p-3 text-center text-sm font-bold transition"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="bg-duck hover:bg-duck-deep flex-2 cursor-pointer rounded-full p-3 text-center text-sm font-bold text-ink-strong shadow-[0_6px_16px_rgba(232,167,11,0.3)] transition disabled:cursor-wait disabled:opacity-70"
          >
            {saving ? 'saving…' : editing ? 'Save changes ♡' : 'Add task ♡'}
          </button>
        </div>
      </form>
    </div>
  );
}
