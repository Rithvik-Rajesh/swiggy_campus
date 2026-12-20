import { cn } from '@/lib/cn';

/** India's standard veg / non-veg symbol. */
export const VegMark = ({ veg, className }: { veg: boolean; className?: string }) => (
  <span role="img" aria-label={veg ? 'Vegetarian' : 'Non-vegetarian'}
    className={cn('inline-grid size-4 shrink-0 place-items-center rounded-[4px] border-[1.5px]', veg ? 'border-leaf' : 'border-wine', className)}>
    <span className={cn('size-1.5 rounded-full', veg ? 'bg-leaf' : 'bg-wine')} />
  </span>
);
