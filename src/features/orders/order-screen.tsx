'use client';
import { ReceiptText, ScanLine } from 'lucide-react';
import { Screen } from '@/components/layout/screen';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardTitle, Muted } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { ORDER_STEPS, STEP } from '@/data/campus';
import { isRepPoint } from '@/lib/fees';
import { rupees } from '@/lib/format';
import { useApp } from '@/store/app';
import { runOrder } from '@/store/order-progress';
import { OrderTimeline } from './order-timeline';

export function OrderScreen({ id }: { id: string }) {
  const order = useApp((s) => s.orders.find((o) => o.id === id));
  const setStep = useApp((s) => s.setOrderStep);
  if (!order) return <Screen title="Order not found" backHref="/"><EmptyState icon={ReceiptText} title="We can't find this order">It may be from an earlier session.</EmptyState></Screen>;
  const received = order.step === STEP.received;

  return (
    <Screen title={received ? 'Enjoy your meal.' : ORDER_STEPS[order.step]} description={`${order.restaurantName} · Order ${order.id}`} backHref="/orders"
      footer={order.step === STEP.ready ? <Button size="lg" block onClick={() => setStep(id, STEP.received)}>I have my order</Button> : undefined}>
      {order.step === STEP.atGate && isRepPoint(order.point) && (
        <section className="rounded-3xl bg-ink p-5 text-ivory">
          <ScanLine className="size-7 text-ember-wash" strokeWidth={1.5} />
          <h2 className="display mt-3 text-xl">Priya is at the gate</h2>
          <p className="mb-5 mt-1.5 text-sm text-ivory/75">In this demo you play the campus rep. Scan the sealed bag to take custody.</p>
          <Button block onClick={() => { setStep(id, STEP.repHasIt); runOrder(id); }}>Scan and confirm</Button>
        </section>
      )}
      <Card><OrderTimeline order={order} /></Card>
      <Card>
        <ul className="space-y-2 text-[15px]">{order.lines.map((l) => <li key={l.name} className="flex justify-between gap-4"><span>{l.name}</span><span className="text-ink-soft">× {l.quantity}</span></li>)}</ul>
        <p className="mt-4 flex items-baseline justify-between border-t border-line pt-3.5"><span className="font-semibold">Total</span><span className="display text-xl">{rupees(order.total)}</span></p>
      </Card>
      {received && <Card><CardTitle>Bought too much?</CardTitle><Muted className="mb-4 mt-1">Sealed items can go on the Bid Board for other students.</Muted><ButtonLink href="/more/bids" variant="outline" size="sm">Open Bid Board</ButtonLink></Card>}
      <p className="px-1 text-center text-sm text-ink-soft">{order.dryRun ? 'Practice order. Nothing was sent to a kitchen or charged.' : 'This is a real order. The progress above is simulated, so follow the Swiggy app for its true status.'}</p>
    </Screen>
  );
}
