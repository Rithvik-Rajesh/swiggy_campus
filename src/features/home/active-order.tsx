import { ChevronRight } from 'lucide-react';
import Link from 'next/link';
import { FoodImage } from '@/components/ui/food-image';
import { ProgressBar } from '@/components/ui/progress-bar';
import { ORDER_STEPS, STEP } from '@/data/campus';
import { useApp } from '@/store/app';

/** Shortcut to the latest order that has not been collected yet. */
export function ActiveOrder() {
  const order = useApp((s) => s.orders.find((o) => o.step < STEP.received));
  if (!order) return null;
  return (
    <Link href={`/orders/${order.id}`} className="flex items-center gap-3.5 rounded-3xl bg-ivory p-3 pr-4 shadow-lift">
      <FoodImage src={order.photo} alt="" sizes="56px" className="size-14 shrink-0 rounded-2xl" />
      <div className="min-w-0 flex-1"><p className="truncate text-sm text-ink-soft">{order.restaurantName}</p><p className="mb-2 truncate font-semibold">{ORDER_STEPS[order.step]}</p><ProgressBar value={order.step / STEP.ready} /></div>
      <ChevronRight className="size-5 shrink-0 text-ink-soft" strokeWidth={1.75} />
    </Link>
  );
}
