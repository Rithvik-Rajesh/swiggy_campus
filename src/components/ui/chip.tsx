import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

interface Props extends ComponentProps<'button'> { selected?: boolean; icon?: LucideIcon }

/** Selectable pill for filters and one-of-many choices. */
export const Chip = ({ selected = false, icon: Icon, className, children, ...props }: Props) => (
  <button
    type="button" aria-pressed={selected}
    className={cn('inline-flex h-10 shrink-0 snap-start items-center gap-2 whitespace-nowrap rounded-full px-4 text-sm font-medium transition active:scale-[0.97]',
      selected ? 'bg-ink text-ivory' : 'bg-cream-deep/70 text-ink-soft hover:text-ink', className)}
    {...props}
  >
    {Icon && <Icon className="size-4" strokeWidth={1.75} />}
    {children}
  </button>
);
