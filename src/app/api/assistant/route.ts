import { z } from 'zod';
import { runAssistant } from '@/server/assistant/run';
import { readSession } from '@/server/swiggy/session';
import type { AssistantEvent } from '@/types/assistant';

const Body = z.object({
  clock: z.enum(['evening', 'night']),
  turns: z.array(z.object({ role: z.enum(['user', 'assistant']), text: z.string().trim().min(1).max(1500) })).min(1).max(12)
    .refine((t) => t[0].role === 'user' && t[t.length - 1].role === 'user'),
});

/** Streams one JSON event per line, so each Swiggy call shows up as it happens. */
export async function POST(req: Request) {
  // Requiring JSON stops other websites from submitting requests here with a plain form.
  if (!req.headers.get('content-type')?.startsWith('application/json')) return Response.json({ error: 'JSON only' }, { status: 415 });
  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: 'That request wasn’t understood.' }, { status: 400 });
  if (!readSession().access_token) return Response.json({ error: 'Connect Swiggy first, in More → Demo controls.' }, { status: 409 });

  const stop = new AbortController();
  req.signal.addEventListener('abort', () => stop.abort());
  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const emit = (event: AssistantEvent) => { if (!stop.signal.aborted) controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`)); };
      await runAssistant({ ...body.data, signal: stop.signal, emit });
      if (!stop.signal.aborted) controller.close();
    },
    cancel: () => stop.abort(),
  });
  return new Response(stream, { headers: { 'Content-Type': 'application/x-ndjson; charset=utf-8', 'Cache-Control': 'no-store' } });
}
