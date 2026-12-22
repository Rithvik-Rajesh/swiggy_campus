import type { Quantities, Restaurant } from '@/types';

/** A cart the assistant put together. Prices and totals are computed by our server, not by the AI. */
export interface Suggestion {
  restaurant: Restaurant;
  items: Quantities;
  people: number;
  subtotal: number;
  fees: number;
  total: number;
  budget: number | null;
}

/** One line of the assistant's streamed response. */
export type AssistantEvent =
  | { type: 'step'; id: number; tool: string; args: unknown; label: string }
  | { type: 'step-done'; id: number; ok: boolean; output: string }
  | { type: 'suggestion'; suggestion: Suggestion }
  | { type: 'reply'; text: string }
  | { type: 'error'; message: string };

export interface ChatTurn { role: 'user' | 'assistant'; text: string }
