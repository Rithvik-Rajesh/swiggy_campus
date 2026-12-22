'use client';
import { BadgeCheck, ShoppingBag, Store } from 'lucide-react';
import { useState } from 'react';
import { Screen } from '@/components/layout/screen';
import { Button, ButtonLink } from '@/components/ui/button';
import { Card, CardTitle, Muted } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { HANDOFF_RULES } from '@/data/campus';
import { MenuItemRow } from '@/features/restaurant/menu-item-row';
import { cartLines, linesSubtotal } from '@/lib/cart';
import { cn } from '@/lib/cn';
import { calculateBill, isRepPoint, REP_HANDOFF } from '@/lib/fees';
import { rupees } from '@/lib/format';
import { useApp, useRestaurant } from '@/store/app';
import { EMPTY_CART } from '@/store/slices/ordering';
import { BillSummary } from './bill-summary';
import { usePlaceOrder } from './use-place-order';

export function CheckoutScreen() {
  const { cart, changeCart, setCart, clock, pass, passLeft } = useApp();
  const restaurant = useRestaurant(cart.restaurantId);
  const { place, placing } = usePlaceOrder();
  const { points, detail } = HANDOFF_RULES[clock];
  const [chosen, setChosen] = useState(points[0]);
  const point = points.includes(chosen) ? chosen : points[0];
  const lines = cartLines(restaurant, cart.items);

  if (!restaurant || !lines.length) {
    return <Screen title="Your cart" backHref="/"><EmptyState icon={ShoppingBag} title={placing ? 'Placing your order' : 'Nothing here yet'}>{!placing && <ButtonLink href="/" size="sm" className="mt-4">Find something to eat</ButtonLink>}</EmptyState></Screen>;
  }

  const closed = !restaurant.open[clock];
  const bill = calculateBill({ point, subtotal: linesSubtotal(lines), clock, pass, passLeft });
  const submit = () => place({ restaurant, lines, source: 'solo', point, total: bill.total, saved: bill.saved }, () => setCart(EMPTY_CART));

  return (
    <Screen title="Your order" description={restaurant.name} backHref={`/restaurant/${restaurant.id}`}
      footer={<Button size="lg" block disabled={placing || closed} onClick={submit}>{closed ? `${restaurant.name} is closed` : placing ? 'Placing order…' : `Place order · ${rupees(bill.total)}`}</Button>}>
      <Card className="py-1.5"><ul>{lines.map(({ item, quantity }) => <MenuItemRow key={item.id} size="sm" item={item} quantity={quantity} onChange={(d) => changeCart(restaurant.id, item.id, d)} />)}</ul></Card>
      <Card>
        <fieldset>
          <legend className="contents"><CardTitle>Where to collect</CardTitle></legend>
          <Muted className="mt-1.5">{detail}</Muted>
          <div className="mt-4 space-y-2.5">
            {points.map((p) => {
              const rep = isRepPoint(p);
              const Icon = rep ? BadgeCheck : Store;
              return (
              <label key={p} className={cn('flex cursor-pointer items-center has-focus-visible:outline-2 has-focus-visible:outline-ember-deep gap-3.5 rounded-2xl border px-4 py-3.5 text-[15px] transition-colors', p === point ? 'border-ember bg-ember-wash' : 'border-line')}>
                <input type="radio" name="point" checked={p === point} onChange={() => setChosen(p)} className="peer sr-only" />
                <Icon className={cn('size-5 shrink-0', p === point ? 'text-ember-deep' : 'text-ink-soft')} strokeWidth={1.75} />
                <span className="min-w-0 flex-1"><span className="block font-semibold">{p.replace(/ \(.*\)/, '')}</span><span className="block text-sm text-ink-soft">{rep ? 'Handed over by a verified rep' : 'Collect it yourself'}</span></span>
                <span className="font-medium">{rep ? (pass && passLeft > 0 ? 'Free' : `+${rupees(REP_HANDOFF)}`) : 'Free'}</span>
              </label>
              );
            })}
          </div>
        </fieldset>
      </Card>
      <BillSummary bill={bill} />
    </Screen>
  );
}
