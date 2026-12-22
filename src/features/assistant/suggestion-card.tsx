'use client';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { FoodImage } from '@/components/ui/food-image';
import { Rating } from '@/components/ui/rating';
import { VegMark } from '@/components/ui/veg-mark';
import { cartLines } from '@/lib/cart';
import { plural, rupees } from '@/lib/format';
import { useApp } from '@/store/app';
import type { Suggestion } from '@/types/assistant';

export function SuggestionCard({ suggestion }: { suggestion: Suggestion }) {
  const router = useRouter();
  const { rememberRestaurants, setCart } = useApp();
  const { restaurant, items, people, subtotal, fees, total, budget } = suggestion;
  const review = () => {
    rememberRestaurants([restaurant]);
    setCart({ restaurantId: restaurant.id, items });
    router.push('/checkout');
  };
  return (
    <section aria-label={`Suggested cart from ${restaurant.name}`} className="animate-enter overflow-hidden rounded-3xl bg-ivory shadow-lift">
      <div className="flex items-center gap-3.5 p-4">
        <FoodImage src={restaurant.photo} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
        <div className="min-w-0">
          <h2 className="display truncate text-xl">{restaurant.name}</h2>
          <p className="mt-1 flex items-center gap-2 text-sm text-ink-soft"><Rating value={restaurant.rating} />{restaurant.eta} min · {restaurant.km} km</p>
        </div>
      </div>
      <ul className="space-y-3 border-y border-line/70 px-4 py-4 text-[15px]">
        {cartLines(restaurant, items).map(({ item, quantity }) => (
          <li key={item.id} className="flex items-start gap-2.5">
            <span className="mt-0.5 shrink-0"><VegMark veg={item.veg} /></span>
            <span className="min-w-0 flex-1">{item.name} <span className="text-ink-soft">× {quantity}</span></span>
            <span className="tabular-nums">{rupees(item.price * quantity)}</span>
          </li>
        ))}
      </ul>
      <div className="p-4">
        <div className="flex items-end justify-between gap-3">
          <p className="text-sm text-ink-soft">{rupees(subtotal)} + {rupees(fees)} fees<br />{rupees(total / people)} each for {plural(people, 'person').replace('persons', 'people')}</p>
          <p className="text-right"><span className="display block text-2xl tabular-nums">{rupees(total)}</span>{budget && <span className="text-sm text-leaf">{total < budget ? `${rupees(budget - total)} under budget` : 'Right on budget'}</span>}</p>
        </div>
        <Button size="lg" block className="mt-4" onClick={review}>Review this cart</Button>
      </div>
    </section>
  );
}
