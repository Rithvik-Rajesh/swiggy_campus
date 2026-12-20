import type { LucideIcon } from 'lucide-react';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

interface Props extends Omit<ComponentProps<'button'>, 'children'> { icon: LucideIcon; label: string }

export const IconButton = ({ icon: Icon, label, className, ...props }: Props) => (
  <button type="button" aria-label={label} className={cn('grid size-11 shrink-0 place-items-center rounded-full bg-ivory text-ink shadow-lift transition active:scale-95', className)} {...props}>
    <Icon className="size-5" strokeWidth={1.75} />
  </button>
);
