'use client';
import { create } from 'zustand';
import { rupees } from '@/lib/format';
import { useApp } from '@/store/app';
import { log } from '@/store/console';
import type { AssistantEvent, ChatTurn, Suggestion } from '@/types/assistant';

export interface Step { id: number; tool: string; label: string; state: 'running' | 'ok' | 'error'; output?: string }
export interface Exchange { id: number; question: string; steps: Step[]; suggestion?: Suggestion; reply?: string; error?: string }

interface AssistantState { exchanges: Exchange[]; busy: boolean; ask: (question: string) => Promise<void>; clear: () => void }

/** What the AI needs to remember about an earlier answer. */
function recap({ reply, suggestion }: Exchange) {
  if (!suggestion) return reply;
  const { restaurant, items, total } = suggestion;
  const dishes = restaurant.menu.filter((i) => items[i.id]).map((i) => `${items[i.id]} × ${i.name}`).join(', ');
  return `${reply ?? ''}\n[Suggested cart: ${dishes} from ${restaurant.name}, ${rupees(total)} with fees]`.trim();
}

const history = (exchanges: Exchange[]): ChatTurn[] =>
  exchanges.slice(-5).flatMap((e) => {
    const answer = recap(e);
    return answer ? [{ role: 'user' as const, text: e.question }, { role: 'assistant' as const, text: answer.slice(0, 1500) }] : [];
  });

let request: AbortController | null = null;

/** The conversation outlives the screen, so checking the cart and coming back keeps it. */
export const useAssistant = create<AssistantState>()((set, get) => ({
  exchanges: [],
  busy: false,
  clear: () => { request?.abort(); request = null; set({ exchanges: [], busy: false }); },
  ask: async (question) => {
    if (get().busy) return;
    const id = Date.now();
    const turns: ChatTurn[] = [...history(get().exchanges), { role: 'user', text: question }];
    const update = (change: (e: Exchange) => Partial<Exchange>) => set((s) => ({ exchanges: s.exchanges.map((e) => (e.id === id ? { ...e, ...change(e) } : e)) }));
    const settlers = new Map<number, ReturnType<typeof log>>();
    const controller = (request = new AbortController());
    set((s) => ({ busy: true, exchanges: [...s.exchanges, { id, question, steps: [] }] }));

    const handle = (event: AssistantEvent) => {
      if (event.type === 'step') {
        settlers.set(event.id, log('live', event.tool, event.args));
        update((e) => ({ steps: [...e.steps, { id: event.id, tool: event.tool, label: event.label, state: 'running' }] }));
      } else if (event.type === 'step-done') {
        settlers.get(event.id)?.(event.ok ? 'ok' : 'error', event.output);
        update((e) => ({ steps: e.steps.map((s) => (s.id === event.id ? { ...s, state: event.ok ? 'ok' : 'error', output: event.output } : s)) }));
      } else if (event.type === 'suggestion') update(() => ({ suggestion: event.suggestion }));
      else if (event.type === 'reply') update(() => ({ reply: event.text }));
      else update(() => ({ error: event.message }));
    };

    try {
      const res = await fetch('/api/assistant', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ clock: useApp.getState().clock, turns }) });
      if (!res.ok || !res.body) throw new Error((await res.json().catch(() => null))?.error ?? 'The assistant didn’t respond.');
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = '';
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += value;
        const lines = buffer.split('\n');
        buffer = lines.pop()!;
        lines.filter(Boolean).forEach((line) => handle(JSON.parse(line)));
      }
      update((e) => (e.reply || e.error ? {} : { error: 'The connection dropped. Try again.' }));
    } catch (e) {
      if (!controller.signal.aborted) update(() => ({ error: e instanceof TypeError ? 'The connection dropped. Try again.' : (e as Error).message }));
    } finally {
      if (request === controller) { request = null; set({ busy: false }); }
    }
  },
}));
