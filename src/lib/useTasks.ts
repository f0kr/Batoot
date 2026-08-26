'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import * as api from './api';
import type { FilterKey, Task, TaskDraft } from './types';

export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterKey>('all');

  useEffect(() => {
    let active = true;
    api
      .listTasks()
      .then((data) => active && setTasks(data))
      .catch((e: Error) => active && setError(e.message))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  /**
   * Toggle and delete apply locally first so the board never lags a click,
   * then roll back if the server disagrees.
   */
  const toggle = useCallback(
    async (id: string) => {
      const previous = tasks;
      const target = tasks.find((t) => t.id === id);
      if (!target) return;

      setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
      try {
        const saved = await api.updateTask(id, { done: !target.done });
        setTasks((prev) => prev.map((t) => (t.id === id ? saved : t)));
      } catch (e) {
        setTasks(previous);
        setError((e as Error).message);
      }
    },
    [tasks],
  );

  const remove = useCallback(
    async (id: string) => {
      const previous = tasks;
      setTasks((prev) => prev.filter((t) => t.id !== id));
      try {
        await api.deleteTask(id);
      } catch (e) {
        setTasks(previous);
        setError((e as Error).message);
      }
    },
    [tasks],
  );

  /** Creation waits for the server, since the id and timestamps come from it. */
  const add = useCallback(async (draft: TaskDraft) => {
    const created = await api.createTask(draft);
    setTasks((prev) => [created, ...prev]);
  }, []);

  /**
   * Edits wait for the server too: the PATCH route may delete a replaced R2
   * blob, and the response is the authoritative row.
   */
  const edit = useCallback(async (id: string, draft: TaskDraft) => {
    const saved = await api.updateTask(id, draft);
    setTasks((prev) => prev.map((t) => (t.id === id ? saved : t)));
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tasks.filter((t) => {
      if (filter !== 'all' && t.cat !== filter) return false;
      if (!q) return true;
      return `${t.title} ${t.desc} ${t.type}`.toLowerCase().includes(q);
    });
  }, [tasks, query, filter]);

  const todo = useMemo(() => visible.filter((t) => !t.done), [visible]);
  const done = useMemo(() => visible.filter((t) => t.done), [visible]);

  const completedPct = tasks.length
    ? Math.round((tasks.filter((t) => t.done).length / tasks.length) * 100)
    : 0;

  const countFor = useCallback(
    (key: FilterKey) => (key === 'all' ? tasks.length : tasks.filter((t) => t.cat === key).length),
    [tasks],
  );

  return {
    todo,
    done,
    loading,
    error,
    dismissError: () => setError(null),
    query,
    setQuery,
    filter,
    setFilter,
    toggle,
    remove,
    add,
    edit,
    completedPct,
    remaining: tasks.filter((t) => !t.done).length,
    countFor,
  };
}
