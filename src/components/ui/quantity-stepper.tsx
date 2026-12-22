'use client';
import { Minus, Plus } from 'lucide-react';
import { cn } from '@/lib/cn';

interface Props { name: string; quantity: number; onChange: (delta: 1 | -1) => void; max?: number; className?: string }

/** "Add" button that becomes a − n + stepper once something is added. */
export function QuantityStepper({ name, quantity, onChange, max = Infinity, className }: Props) {
  const shell = 'h-10 w-26 rounded-xl text-sm font-bold shadow-lift';
  if (!quantity) {
    return (
      <button type="button" aria-label={`Add ${name}`} disabled={max <= 0} onClick={() => onChange(1)}
        className={cn(shell, 'border border-line bg-ivory text-ember-deep transition active:scale-95 disabled:opacity-45', className)}>
        <span className="flex items-center justify-center gap-1">Add <Plus className="size-3.5" strokeWidth={2.5} /></span>
      </button>
    );
  }
  return (
    <div className={cn(shell, 'flex items-center justify-between bg-ember text-white', className)}>
      <button type="button" aria-label={`Remove one ${name}`} onClick={() => onChange(-1)} className="grid h-full w-9 place-items-center"><Minus className="size-4" /></button>
      <span aria-live="polite" className="tabular-nums">{quantity}</span>
      <button type="button" aria-label={`Add one more ${name}`} disabled={quantity >= max} onClick={() => onChange(1)} className="grid h-full w-9 place-items-center disabled:opacity-40"><Plus className="size-4" /></button>
    </div>
  );
}
