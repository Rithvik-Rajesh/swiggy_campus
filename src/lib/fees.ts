import type { Clock, Pass } from '@/types';

const DELIVERY = 30;
export const REP_HANDOFF = 15;
const OWL_DELIVERY_OFF = 15;

export interface Bill {
  subtotal: number; delivery: number; handoff: number; total: number; saved: number; passNote?: string;
}

export const isRepPoint = (point: string) => /rep/.test(point);

export function calculateBill(
  { point, subtotal, clock, pass, passLeft }:
  { point: string; subtotal: number; clock: Clock; pass: Pass | null; passLeft: number },
): Bill {
  const rep = isRepPoint(point);
  let delivery = DELIVERY;
  let handoff = rep ? REP_HANDOFF : 0;
  const perks: string[] = [];
  // The delivery perk lasts all month; only the free hand-offs run out.
  if (pass?.id === 'owl' && clock === 'night') { delivery -= OWL_DELIVERY_OFF; perks.push(`₹${OWL_DELIVERY_OFF} off delivery`); }
  if (pass && passLeft > 0 && rep) { handoff = 0; perks.push('rep hand-off free'); }
  const passNote = pass && perks.length ? `${pass.name}: ${perks.join(', ')}` : undefined;
  return {
    subtotal, delivery, handoff, passNote,
    total: subtotal + delivery + handoff,
    saved: DELIVERY - delivery + (rep ? REP_HANDOFF - handoff : 0),
  };
}
