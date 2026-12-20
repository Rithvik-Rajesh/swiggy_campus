'use client';
import { toast } from 'sonner';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { FoodImage } from '@/components/ui/food-image';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { CAMPUS } from '@/data/campus';
import { MARKET } from '@/data/community';
import { plural, rupees } from '@/lib/format';
import { useApp } from '@/store/app';

export function MarketScreen() {
  const { marketStock, marketCart, changeMarketCart, orderMarket } = useApp();
  const count = Object.values(marketCart).reduce((a, b) => a + b, 0);
  const total = MARKET.reduce((s, i) => s + i.price * (marketCart[i.id] ?? 0), 0);
  const order = () => { const paid = orderMarket(); toast.success('Order placed', { description: `${rupees(paid)}. Pick it up from the ${CAMPUS.locker}.` }); };
  return (
    <Screen title="Hostel Market" description={`Pick up from the ${CAMPUS.locker}.`} backHref="/more"
      footer={count > 0 ? <Button size="lg" block onClick={order}>Order {plural(count, 'item')} · {rupees(total)}</Button> : undefined}>
      <ul className="grid grid-cols-2 gap-x-4 gap-y-7">
        {MARKET.map((i) => {
          const stock = marketStock[i.id];
          return (
            <li key={i.id}>
              <FoodImage src={i.photo} alt="" sizes="180px" className="aspect-square rounded-3xl" />
              <h2 className="mt-3 font-semibold">{i.name}</h2>
              <p className="text-sm text-ink-soft">{stock <= 0 ? 'Sold out' : stock <= 3 ? `Only ${stock} left` : `${stock} in stock`}</p>
              <div className="mt-2.5 flex items-center justify-between"><span className="font-semibold tabular-nums">{rupees(i.price)}</span><QuantityStepper name={i.name} quantity={marketCart[i.id] ?? 0} max={stock} onChange={(d) => changeMarketCart(i.id, d)} /></div>
            </li>
          );
        })}
      </ul>
    </Screen>
  );
}
