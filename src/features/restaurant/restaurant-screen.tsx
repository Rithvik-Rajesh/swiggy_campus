'use client';
import { Moon, SearchX, WifiOff } from 'lucide-react';
import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { BackLink, Screen } from '@/components/layout/screen';
import { Button, ButtonLink } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { FoodImage } from '@/components/ui/food-image';
import { Rating } from '@/components/ui/rating';
import { Skeleton } from '@/components/ui/skeleton';
import { useApp, useRestaurant } from '@/store/app';
import type { MenuItem } from '@/types';
import { MenuItemRow } from './menu-item-row';

/** Dishes that can be ordered here come first in each category. */
const byCategory = (menu: MenuItem[]) => {
  const groups = new Map<string, MenuItem[]>();
  menu.forEach((i) => groups.set(i.category, [...(groups.get(i.category) ?? []), i]));
  return [...groups].map(([title, items]) => ({ title, items: items.sort((a, b) => Number(b.orderable) - Number(a.orderable)) }));
};

export function RestaurantScreen({ id }: { id: string }) {
  const restaurant = useRestaurant(id);
  const { cart, changeCart, setCart, loadMenu, clock } = useApp();
  const [vegOnly, setVegOnly] = useState(false);
  const [quickAdd, setQuickAdd] = useState(false);
  const [error, setError] = useState('');
  const load = () => { setError(''); loadMenu(id).catch((e: Error) => setError(e.message)); };
  useEffect(load, [id, loadMenu]);

  if (!restaurant) {
    return <Screen title="Not found" backHref="/"><EmptyState icon={SearchX} title="This restaurant isn't loaded"><p className="mb-4">Find it again from Home.</p><ButtonLink href="/" size="sm">Go to Home</ButtonLink></EmptyState></Screen>;
  }

  const closed = !restaurant.open[clock];
  const inCart = cart.restaurantId === id ? cart.items : {};
  const change = (itemId: string, delta: number) => {
    const previous = cart;
    changeCart(id, itemId, delta);
    if (previous.restaurantId && previous.restaurantId !== id) {
      toast('Started a new cart', { description: 'A cart holds one restaurant at a time.', action: { label: 'Undo', onClick: () => setCart(previous) } });
    }
  };
  const groups = byCategory(restaurant.menu.filter((i) => (!vegOnly || i.veg) && (!quickAdd || i.orderable)));

  return (
    <Screen
      hero={<div className="relative"><FoodImage src={restaurant.photo} alt={`Food from ${restaurant.name}`} priority sizes="412px" className="aspect-[4/3]" /><BackLink href="/" className="absolute left-5 top-5" /></div>}
      className="relative -mt-9 rounded-t-[2.25rem] bg-cream pb-28 pt-7"
    >
      <header>
        <h1 className="display text-[2.1rem]">{restaurant.name}</h1>
        <p className="mt-2 text-[15px] text-ink-soft">{restaurant.cuisine}</p>
        <dl className="mt-5 grid grid-cols-3 divide-x divide-line border-y border-line py-4 text-center">
          {[['Rating', <Rating key="r" value={restaurant.rating} />], ['Delivery', `${restaurant.eta} min`], ['Distance', `${restaurant.km} km`]].map(([label, value]) => (
            <div key={label as string} className="flex flex-col-reverse"><dt className="text-xs text-ink-soft">{label}</dt><dd className="font-semibold">{value}</dd></div>
          ))}
        </dl>
      </header>
      {closed && <p className="flex items-center gap-3 rounded-2xl bg-ember-wash px-4 py-3.5 text-[15px] font-medium"><Moon className="size-5 shrink-0 text-ember" strokeWidth={1.75} />Closed for the night. You can still browse.</p>}
      <div className="flex gap-2">
        <Chip selected={vegOnly} onClick={() => setVegOnly(!vegOnly)}>Veg only</Chip>
        {restaurant.live && <Chip selected={quickAdd} onClick={() => setQuickAdd(!quickAdd)}>Ready to add</Chip>}
      </div>
      {error && <EmptyState icon={WifiOff} title="The menu didn't load"><p className="mb-4">{error}</p><Button size="sm" onClick={load}>Try again</Button></EmptyState>}
      {!error && !restaurant.menu.length && [0, 1, 2].map((i) => <Skeleton key={i} className="h-36" />)}
      {restaurant.menu.length > 0 && !groups.length && <EmptyState icon={SearchX} title="No dishes match">Turn off a filter to see the full menu.</EmptyState>}
      {groups.map((g) => (
        <section key={g.title}>
          <h2 className="display text-[1.4rem]">{g.title}</h2>
          <ul>{g.items.map((item) => <MenuItemRow key={item.id} item={item} closed={closed} quantity={inCart[item.id] ?? 0} onChange={(d) => change(item.id, d)} />)}</ul>
        </section>
      ))}
    </Screen>
  );
}
