import Link from 'next/link';
import { Badge } from '@/components/ui/badge';
import { FoodImage } from '@/components/ui/food-image';
import { Rating } from '@/components/ui/rating';
import { cn } from '@/lib/cn';
import type { Restaurant } from '@/types';

interface Props { restaurant: Restaurant; layout?: 'wide' | 'compact'; note?: string; priority?: boolean }

export function RestaurantCard({ restaurant: r, layout = 'wide', note, priority }: Props) {
  const compact = layout === 'compact';
  return (
    <Link href={`/restaurant/${r.id}`} className={cn('group block', compact && 'w-42 shrink-0 snap-start')}>
      <div className="relative">
        <FoodImage src={r.photo} alt="" priority={priority} sizes={compact ? '168px' : '380px'} className={cn('rounded-3xl', compact ? 'aspect-square' : 'aspect-[16/10]')} />
        <Badge tone="glass" className="absolute bottom-3 left-3">{r.eta} min</Badge>
      </div>
      <div className="px-1 pt-3">
        <div className="flex items-start justify-between gap-3">
          <h3 className={cn('display min-w-0', compact ? 'truncate text-lg' : 'text-xl')}>{r.name}</h3>
          {!compact && <Rating value={r.rating} count={r.ratingCount} className="shrink-0 pt-0.5 text-sm" />}
        </div>
        <p className="mt-1 truncate text-sm text-ink-soft">{r.cuisine}</p>
        {compact
          ? <p className="mt-1 flex items-center gap-2 truncate text-sm text-ink-soft"><Rating value={r.rating} className="text-ink" /><span className="truncate">{note ?? `${r.km} km`}</span></p>
          : <p className="mt-0.5 truncate text-sm text-ink-soft">{[r.area, r.km > 0 && `${r.km} km`, r.costForTwo].filter(Boolean).join(' · ')}</p>}
      </div>
    </Link>
  );
}
