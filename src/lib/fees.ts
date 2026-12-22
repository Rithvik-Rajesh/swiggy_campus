import type { Clock, Pass } from '@/types';

const DELIVERY = 30;
export const REP_HANDOFF = 15;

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
  let passNote: string | undefined;
  if (pass && passLeft > 0) {
    if (rep) { handoff = 0; passNote = `${pass.name}: rep hand-off free`; }
    if (clock === 'night' && pass.id === 'owl') { delivery = 15; passNote = `${pass.name}: ₹15 off delivery, hand-off free`; }
  }
  return {
    subtotal, delivery, handoff, passNote,
    total: subtotal + delivery + handoff,
    saved: DELIVERY - delivery + (rep ? REP_HANDOFF - handoff : 0),
  };
}
