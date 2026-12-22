import { toast } from 'sonner';
import { STEP } from '@/data/campus';
import { isRepPoint } from '@/lib/fees';
import { useApp } from './app';

const running = new Set<string>();

/** Moves a demo order forward until it needs a person: the rep scan at the gate (rep hand-offs only), or collection. */
export function runOrder(id: string) {
  if (running.has(id)) return;
  running.add(id);
  const tick = () => {
    const order = useApp.getState().orders.find((o) => o.id === id);
    const rep = !!order && isRepPoint(order.point);
    if (!order || (rep && order.step === STEP.atGate) || order.step >= STEP.ready) { running.delete(id); return; }
    const step = !rep && order.step === STEP.atGate ? STEP.ready : order.step + 1;
    useApp.getState().setOrderStep(id, step);
    if (step === STEP.atGate) toast('Your order reached Gate 2', { description: rep ? 'A campus rep needs to scan it.' : 'The desk is checking it in.' });
    if (step === STEP.ready) toast.success('Your order is ready to collect');
    setTimeout(tick, 2200);
  };
  setTimeout(tick, 1800);
}

export const resumeOrders = () => useApp.getState().orders.forEach((o) => runOrder(o.id));
