import { cva, type VariantProps } from 'class-variance-authority';
import type { ComponentProps } from 'react';
import { cn } from '@/lib/cn';

const badge = cva('inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', {
  variants: {
    tone: {
      ember: 'bg-ember-wash text-ember-deep', leaf: 'bg-leaf-wash text-leaf',
      wine: 'bg-wine-wash text-wine', neutral: 'bg-cream-deep text-ink-soft', glass: 'bg-ink/75 text-ivory backdrop-blur',
    },
  },
  defaultVariants: { tone: 'neutral' },
});

export const Badge = ({ tone, className, ...props }: ComponentProps<'span'> & VariantProps<typeof badge>) => (
  <span className={cn(badge({ tone }), className)} {...props} />
);
