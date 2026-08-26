'use client';

import { useEffect, useState } from 'react';
import { todayISO } from '@/lib/date';
import { PIN_SLOT, type PhotoSlot } from '@/lib/photos';
import type { Task, TaskDraft } from '@/lib/types';
import { usePhotos } from '@/lib/usePhotos';
import { useTasks } from '@/lib/useTasks';
import DoneCard from './DoneCard';
import FilterChips from './FilterChips';
import Header from './Header';
import PhotoModal from './PhotoModal';
import PhotoRail from './PhotoRail';
import TaskModal from './TaskModal';
import Sidebar from './Sidebar';
import TaskCard from './TaskCard';
import TaskColumn from './TaskColumn';

export default function Board() {
  const {
    todo,
    done,
    loading,
    error,
    dismissError,
    query,
    setQuery,
    filter,
    setFilter,
    toggle,
    remove,
    add,
    edit,
    completedPct,
    remaining,
    countFor,
  } = useTasks();

  const { photoFor, savePhoto, resetPhoto } = usePhotos();

  const [navOpen, setNavOpen] = useState(false);
  /** null = closed, 'new' = create, a Task = edit that task. */
  const [editor, setEditor] = useState<Task | 'new' | null>(null);
  /** Which taped frame is being customised, if any. */
  const [photoEditor, setPhotoEditor] = useState<PhotoSlot | null>(null);
  const today = todayISO();

  // Lock body scroll while an overlay owns the screen.
  useEffect(() => {
    const locked = editor !== null || photoEditor !== null || navOpen;
    document.body.style.overflow = locked ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [editor, photoEditor, navOpen]);

  const save = async (draft: TaskDraft) => {
    if (editor && editor !== 'new') await edit(editor.id, draft);
    else await add(draft);
    setEditor(null);
  };

  const customise = (slot: PhotoSlot) => {
    setNavOpen(false);
    setPhotoEditor(slot);
  };

  return (
    /*
     * Below lg the page scrolls normally and the sidebar is an off-canvas
     * drawer. At lg and up the shell is pinned to the viewport and each column
     * scrolls independently — the behaviour the original design had.
     */
    <div className="bg-screen min-h-dvh lg:h-dvh lg:overflow-hidden">
      <div className="mx-auto flex min-h-dvh w-full max-w-[1440px] lg:h-dvh">
        {navOpen && (
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setNavOpen(false)}
            className="bg-scrim/40 fixed inset-0 z-30 cursor-default lg:hidden"
          />
        )}

        <Sidebar
          filter={filter}
          onFilter={(key) => {
            setFilter(key);
            setNavOpen(false);
          }}
          countFor={countFor}
          completedPct={completedPct}
          pinPhoto={photoFor(PIN_SLOT.key)}
          onCustomisePhoto={customise}
          open={navOpen}
          onClose={() => setNavOpen(false)}
        />

        <main className="flex min-w-0 flex-1 flex-col px-4 pt-4 sm:px-6 sm:pt-5">
          <Header
            query={query}
            onQuery={setQuery}
            remaining={remaining}
            onNew={() => setEditor('new')}
            onMenu={() => setNavOpen(true)}
          />

          <PhotoRail photoFor={photoFor} onCustomise={customise} />

          <FilterChips filter={filter} onFilter={setFilter} />

          {error && (
            <div className="text-overdue bg-overdue-bg mb-3 flex items-center gap-3 rounded-[14px] px-4 py-2.5 text-[13px] font-semibold">
              <span className="flex-1">{error}</span>
              <button
                type="button"
                onClick={dismissError}
                className="cursor-pointer font-bold"
                aria-label="Dismiss error"
              >
                ×
              </button>
            </div>
          )}

          <div className="grid flex-1 grid-cols-1 gap-4 pb-6 md:grid-cols-2 md:gap-[18px] lg:min-h-0">
            <TaskColumn
              title="To Do"
              count={todo.length}
              dotClass="bg-duck"
              glyph="✦"
              glyphClass="text-bubble-pale"
              isEmpty={!loading && todo.length === 0}
              emptyText={loading ? 'loading…' : 'nothing here — add a task ✦'}
              emptyClass="border-line-dash text-ink-faint"
            >
              {todo.map((task) => (
                <TaskCard
                  key={task.id}
                  task={task}
                  today={today}
                  onToggle={toggle}
                  onDelete={remove}
                  onEdit={setEditor}
                />
              ))}
            </TaskColumn>

            <TaskColumn
              title="Done"
              count={done.length}
              dotClass="bg-pond"
              glyph="✧"
              glyphClass="text-pond-leaf"
              isEmpty={!loading && done.length === 0}
              emptyText="finished tasks land here"
              emptyClass="border-pond-line-soft text-pond-ink-faint"
            >
              {done.map((task) => (
                <DoneCard
                  key={task.id}
                  task={task}
                  onToggle={toggle}
                  onDelete={remove}
                  onEdit={setEditor}
                />
              ))}
            </TaskColumn>
          </div>
        </main>
      </div>

      {editor && (
        <TaskModal
          /* Remount per task so the form re-seeds from the row being edited. */
          key={editor === 'new' ? 'new' : editor.id}
          task={editor === 'new' ? undefined : editor}
          onClose={() => setEditor(null)}
          onSave={save}
        />
      )}

      {photoEditor && (
        <PhotoModal
          /* Remount per frame so the dialog re-seeds from the picture in it. */
          key={photoEditor.key}
          slot={photoEditor}
          photo={photoFor(photoEditor.key)}
          onClose={() => setPhotoEditor(null)}
          onSave={async (draft) => {
            await savePhoto(photoEditor.key, draft);
            setPhotoEditor(null);
          }}
          onReset={async () => {
            await resetPhoto(photoEditor.key);
            setPhotoEditor(null);
          }}
        />
      )}
    </div>
  );
}
