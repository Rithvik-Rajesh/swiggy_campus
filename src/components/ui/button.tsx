import { cva, type VariantProps } from 'class-variance-authority';
import Link from 'next/link';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

const button = cva(
  'inline-flex shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-2xl font-semibold transition active:scale-[0.98] disabled:opacity-45 disabled:active:scale-100',
  {
    variants: {
      variant: {
        primary: 'bg-ember text-white hover:bg-ember-deep',
        dark: 'bg-ink text-ivory hover:bg-ink/90',
        outline: 'border border-line bg-ivory text-ink hover:border-ink-soft',
        quiet: 'text-ember-deep hover:bg-ember-wash',
      },
      size: { lg: 'h-14 px-6 text-base', md: 'h-11 px-5 text-sm', sm: 'h-9 rounded-xl px-3.5 text-sm' },
      block: { true: 'w-full' },
    },
    defaultVariants: { variant: 'primary', size: 'md' },
  },
);
type Variants = VariantProps<typeof button>;

export const Button = ({ variant, size, block, className, ...props }: ComponentProps<'button'> & Variants) => (
  <button type="button" className={cn(button({ variant, size, block }), className)} {...props} />
);
export const ButtonLink = ({ variant, size, block, className, ...props }: ComponentProps<typeof Link> & Variants) => (
  <Link className={cn(button({ variant, size, block }), className)} {...props} />
);
