'use client';
import { ReceiptText } from 'lucide-react';
import Link from 'next/link';
import { Screen } from '@/components/layout/screen';
import { EmptyState } from '@/components/ui/empty-state';
import { FoodImage } from '@/components/ui/food-image';
import { ORDER_STEPS, STEP } from '@/data/campus';
import { rupees } from '@/lib/format';
import { useApp } from '@/store/app';

export function OrdersScreen() {
  const orders = useApp((s) => s.orders);
  return (
    <Screen title="Your orders" backHref="/">
      {!orders.length && <EmptyState icon={ReceiptText} title="No orders yet">They show up here once you place one.</EmptyState>}
      {orders.map((o) => (
        <Link key={o.id} href={`/orders/${o.id}`} className="flex items-center gap-4 rounded-3xl bg-ivory p-3 pr-5 shadow-lift">
          <FoodImage src={o.photo} alt="" sizes="72px" className="size-18 shrink-0 rounded-2xl" />
          <div className="min-w-0 flex-1"><p className="truncate font-semibold">{o.restaurantName}</p><p className={o.step === STEP.received ? 'truncate text-sm text-ink-soft' : 'truncate text-sm font-medium text-ember-deep'}>{o.step === STEP.received ? 'Collected' : ORDER_STEPS[o.step]}</p></div>
          <span className="font-medium tabular-nums">{rupees(o.total)}</span>
        </Link>
      ))}
    </Screen>
  );
}
