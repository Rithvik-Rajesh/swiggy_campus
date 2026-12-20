import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

export const Card = ({ className, ...props }: ComponentProps<'section'>) => (
  <section className={cn('rounded-3xl bg-ivory p-5 shadow-lift', className)} {...props} />
);
export const CardTitle = ({ className, ...props }: ComponentProps<'h2'>) => (
  <h2 className={cn('display text-xl', className)} {...props} />
);
export const Muted = ({ className, ...props }: ComponentProps<'p'>) => (
  <p className={cn('text-sm leading-relaxed text-ink-soft', className)} {...props} />
);
