'use client';
import { MapPin, ReceiptText, ScanLine } from 'lucide-react';
import { Screen } from '@/components/layout/screen';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardTitle, Muted } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { FoodImage } from '@/components/ui/food-image';
import { ProgressBar } from '@/components/ui/progress-bar';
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
    <Screen title={received ? 'Order collected' : 'Track order'} description={`Order ${order.id}`} backHref="/orders"
      footer={order.step === STEP.ready ? <Button size="lg" block onClick={() => setStep(id, STEP.received)}>I have my order</Button> : undefined}>
      <Card className="p-3">
        <FoodImage src={order.photo} alt="" priority sizes="360px" className="aspect-[2/1] rounded-2xl" />
        <div className="p-2.5 pt-4">
          <p className="text-sm text-ink-soft">{order.restaurantName}</p>
          <h2 aria-live="polite" className="display mt-1 text-[1.6rem]">{received ? 'Enjoy your meal.' : ORDER_STEPS[order.step]}</h2>
          <div className="my-4"><ProgressBar value={order.step / STEP.ready} /></div>
          <p className="flex items-center gap-2 text-[15px]"><MapPin className="size-4.5 shrink-0 text-ember" strokeWidth={1.9} />{order.point.replace(/ \(.*\)/, '')}</p>
        </div>
      </Card>
      {order.step === STEP.atGate && isRepPoint(order.point) && (
        <section className="animate-enter rounded-3xl bg-ink p-5 text-ivory">
          <div className="flex items-center gap-3.5">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-ember"><ScanLine className="size-6" strokeWidth={1.75} /></span>
            <div><p className="text-sm text-ivory/75">Campus rep view</p><h2 className="display text-xl">Priya is at the gate</h2></div>
          </div>
          <p className="my-4 text-[15px] text-ivory/85">Check the seal, then scan the bag to take custody.</p>
          <Button block onClick={() => { setStep(id, STEP.repHasIt); runOrder(id); }}>Scan and confirm</Button>
        </section>
      )}
      <Card><OrderTimeline order={order} /></Card>
      <Card>
        <CardTitle className="mb-4">Your items</CardTitle>
        <ul className="space-y-2 text-[15px]">{order.lines.map((l) => <li key={l.name} className="flex justify-between gap-4"><span>{l.name}</span><span className="text-ink-soft">× {l.quantity}</span></li>)}</ul>
        <p className="mt-4 flex items-baseline justify-between border-t border-line pt-3.5"><span className="font-semibold">Total</span><span className="display text-xl">{rupees(order.total)}</span></p>
      </Card>
      {received && <Card><CardTitle>Bought too much?</CardTitle><Muted className="mb-4 mt-1">Sealed items can go on the Bid Board for other students.</Muted><ButtonLink href="/more/bids" variant="outline" size="sm">Open Bid Board</ButtonLink></Card>}
      <p className="px-1 text-center text-sm text-ink-soft">{order.dryRun ? 'Practice order. Nothing is sent to a kitchen or charged.' : 'This is a real order. The progress above is simulated, so follow the Swiggy app for its true status.'}</p>
    </Screen>
  );
}
