import type { ReactNode } from 'react';
import { FoodImage } from '@/components/ui/food-image';
import type { Restaurant } from '@/types';

export const ShopRow = ({ restaurant, detail, trailing, children }: { restaurant: Restaurant; detail: ReactNode; trailing?: ReactNode; children?: ReactNode }) => (
  <li className="flex items-center gap-4 border-b border-line py-4 last:border-0">
    <FoodImage src={restaurant.photo} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
    <div className="min-w-0 flex-1"><p className="truncate font-semibold">{restaurant.name}</p><p className="text-sm text-ink-soft">{detail}</p>{children}</div>
    {trailing}
  </li>
);
