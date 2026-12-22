import { FoodImage } from '@/components/ui/food-image';
import { cn } from '@/lib/cn';
import type { Restaurant } from '@/types';

interface Props { restaurants: Restaurant[]; selected: string | null; onSelect: (id: string) => void }

export const RestaurantPicker = ({ restaurants, selected, onSelect }: Props) => (
  <div className="rail items-start pt-1">
    {restaurants.map((r) => (
      <button key={r.id} type="button" aria-pressed={r.id === selected} onClick={() => onSelect(r.id)} className="w-28 shrink-0 snap-start text-left">
        <FoodImage src={r.photo} alt="" sizes="112px" className={cn('aspect-square rounded-3xl transition', r.id === selected && 'ring-2 ring-ember ring-offset-2 ring-offset-cream')} />
        <span className={cn('mt-2 block text-sm leading-tight', r.id === selected ? 'font-semibold' : 'text-ink-soft')}>{r.name}</span>
      </button>
    ))}
  </div>
);
