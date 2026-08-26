'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import TootieDuck from '@/components/TootieDuck';

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) {
        const next = params.get('next');
        router.replace(next?.startsWith('/') ? next : '/');
        router.refresh();
        return;
      }
      const body = await res.json().catch(() => null);
      setError(body?.error ?? 'Could not sign in');
    } catch {
      setError('Could not reach the server');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="bg-screen flex min-h-dvh items-center justify-center px-5 py-10">
      <form
        onSubmit={submit}
        className="bg-card border-line w-full max-w-[380px] rounded-[28px] border-[1.5px] px-6 py-8 text-center shadow-[0_18px_44px_rgba(150,110,30,0.14)]"
      >
        <div className="animate-bob flex justify-center">
          <TootieDuck />
        </div>

        <h1 className="font-display text-ink-heading mt-3 text-2xl font-bold">Batoot</h1>
        <p className="text-ink-faint mt-1 text-xs font-semibold">daily to-dos</p>

        <label
          htmlFor="password"
          className="text-ink-faint mt-7 block text-left text-[11px] font-bold tracking-[0.08em]"
        >
          PASSWORD
        </label>
        <input
          id="password"
          type="password"
          autoFocus
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          className="border-line bg-field text-ink mt-1.5 w-full rounded-[14px] border-[1.5px] px-[13px] py-[11px] text-sm font-semibold outline-none"
        />

        {error && (
          <p className="text-overdue bg-overdue-bg mt-3 rounded-[10px] px-3 py-2 text-xs font-semibold">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={busy || password.length === 0}
          className="bg-duck hover:bg-duck-deep mt-5 w-full cursor-pointer rounded-full py-3 text-sm font-bold text-ink-strong shadow-[0_6px_16px_rgba(232,167,11,0.3)] transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {busy ? 'checking…' : 'Let me in ♡'}
        </button>
      </form>
    </div>
  );
}
