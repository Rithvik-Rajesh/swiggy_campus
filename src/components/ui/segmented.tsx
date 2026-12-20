'use client';
import { motion } from 'motion/react';
import { useId } from 'react';
import { cn } from '@/lib/cn';

interface Props<T extends string> { label: string; value: T; options: { value: T; label: string }[]; onChange: (value: T) => void; className?: string }

export function Segmented<T extends string>({ label, value, options, onChange, className }: Props<T>) {
  const id = useId();
  return (
    <div role="group" aria-label={label} className={cn('flex rounded-2xl bg-cream-deep/70 p-1', className)}>
      {options.map((o) => (
        <button key={o.value} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}
          className={cn('relative h-10 flex-1 rounded-xl px-2 text-sm font-semibold transition-colors', o.value === value ? 'text-ivory' : 'text-ink-soft')}>
          {o.value === value && <motion.span layoutId={id} className="absolute inset-0 rounded-xl bg-ink" transition={{ type: 'spring', bounce: 0.15, duration: 0.45 }} />}
          <span className="relative">{o.label}</span>
        </button>
      ))}
    </div>
  );
}
