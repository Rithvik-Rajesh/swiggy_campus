import { HANDOFF_RULES } from '@/data/campus';
import { log } from '@/store/console';
import type { Clock, SwiggyStatus } from '@/types';
import type { Slice } from '../types';

export interface Metrics { orders: number; gmv: number; handoffs: number; rooms: number; scheduled: number; votes: number; bids: number; saved: number }

export interface SessionSlice {
  clock: Clock;
  status: SwiggyStatus | null;
  metrics: Metrics;
  setClock: (clock: Clock) => void;
  loadStatus: () => Promise<void>;
  track: (changes: Partial<Metrics>) => void;
}

export const createSessionSlice: Slice<SessionSlice> = (set) => ({
  clock: 'evening',
  status: null,
  metrics: { orders: 0, gmv: 0, handoffs: 0, rooms: 0, scheduled: 0, votes: 0, bids: 0, saved: 0 },
  setClock: (clock) => {
    log('campus', 'campus.get_rules', { clock }, HANDOFF_RULES[clock].label);
    set({ clock });
  },
  loadStatus: async () => {
    const status = await fetch('/auth/status').then((r) => r.json()).catch(() => ({ connected: false, realOrders: false }));
    set({ status });
  },
  /** Adds to the pilot metrics. */
  track: (changes) => set((s) => {
    const metrics = { ...s.metrics };
    for (const key of Object.keys(changes) as (keyof Metrics)[]) metrics[key] += changes[key] ?? 0;
    return { metrics };
  }),
});
