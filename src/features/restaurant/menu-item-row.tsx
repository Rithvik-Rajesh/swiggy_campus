import { FoodImage } from '@/components/ui/food-image';
import { QuantityStepper } from '@/components/ui/quantity-stepper';
import { Rating } from '@/components/ui/rating';
import { VegMark } from '@/components/ui/veg-mark';
import { cn } from '@/lib/cn';
import { rupees } from '@/lib/format';
import type { MenuItem } from '@/types';

interface Props { item: MenuItem; quantity: number; onChange: (delta: 1 | -1) => void; size?: 'lg' | 'sm'; closed?: boolean }

export function MenuItemRow({ item, quantity, onChange, size = 'lg', closed = false }: Props) {
  const large = size === 'lg';
  return (
    <li className={cn('flex gap-4 border-b border-line last:border-0', large ? 'py-6' : 'items-center py-4')}>
      <div className="min-w-0 flex-1">
        <VegMark veg={item.veg} />
        <h3 className={cn('font-semibold leading-snug', large ? 'mt-1.5 text-[17px]' : 'mt-1 text-[15px]')}>{item.name}</h3>
        <p className="mt-1 flex items-center gap-2.5 text-[15px]"><span className="font-medium tabular-nums">{rupees(item.price)}</span>{!!item.rating && <Rating value={item.rating} className="text-sm" />}</p>
        {large && item.description && <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-soft">{item.description}</p>}
        {item.sealed && large && <p className="mt-2 text-sm text-ink-soft">Sealed pack</p>}
      </div>
      <div className={cn('flex shrink-0 flex-col items-center', large ? 'w-32' : 'w-26')}>
        {large && <FoodImage src={item.photo} alt="" sizes="128px" className="aspect-square w-full rounded-3xl" />}
        {closed ? null : item.orderable
          ? <QuantityStepper name={item.name} quantity={quantity} onChange={onChange} className={large ? '-mt-5 relative' : undefined} />
          : <p className="mt-2 text-center text-xs leading-snug text-ink-soft">Has options. Order it in the Swiggy app.</p>}
      </div>
    </li>
  );
}
