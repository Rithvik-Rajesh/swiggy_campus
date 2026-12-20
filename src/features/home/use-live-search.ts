'use client';
import { useEffect, useState } from 'react';
import { searchLive } from '@/lib/swiggy-client';
import { useApp } from '@/store/app';
import type { Restaurant } from '@/types';

interface Result { query: string; restaurants: Restaurant[]; error?: string }

/** Real restaurants near the student's saved Swiggy address. Idle until an account is connected. */
export function useLiveSearch(query: string) {
  const connected = useApp((s) => s.status?.connected ?? false);
  const remember = useApp((s) => s.rememberRestaurants);
  const [result, setResult] = useState<Result | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!connected) return;
    let stale = false;
    searchLive(query)
      .then((restaurants) => { if (!stale) { remember(restaurants); setResult({ query, restaurants }); } })
      .catch((e: Error) => { if (!stale) setResult({ query, restaurants: [], error: e.message }); });
    return () => { stale = true; };
  }, [query, connected, attempt, remember]);

  const current = result?.query === query ? result : null;
  return { connected, loading: connected && !current, restaurants: current?.restaurants ?? [], error: current?.error, retry: () => { setResult(null); setAttempt((n) => n + 1); } };
}
