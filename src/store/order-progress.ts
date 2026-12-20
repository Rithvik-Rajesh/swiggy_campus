import { toast } from 'sonner';
import { STEP } from '@/data/campus';
import { useApp } from './app';

const running = new Set<string>();

/** Moves a demo order forward until it needs a person: the rep scan at the gate, or collection. */
export function runOrder(id: string) {
  if (running.has(id)) return;
  running.add(id);
  const tick = () => {
    const order = useApp.getState().orders.find((o) => o.id === id);
    if (!order || order.step === STEP.atGate || order.step >= STEP.ready) { running.delete(id); return; }
    const step = order.step + 1;
    useApp.getState().setOrderStep(id, step);
    if (step === STEP.atGate) toast('Your order reached Gate 2', { description: 'A campus rep needs to scan it.' });
    if (step === STEP.ready) toast.success('Your order is ready to collect');
    setTimeout(tick, 2200);
  };
  setTimeout(tick, 1800);
}

export const resumeOrders = () => useApp.getState().orders.forEach((o) => runOrder(o.id));
