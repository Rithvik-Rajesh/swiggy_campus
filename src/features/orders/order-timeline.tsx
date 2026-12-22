import { Check } from 'lucide-react';
import { ORDER_STEPS, STEP } from '@/data/campus';
import { cn } from '@/lib/cn';
import { isRepPoint } from '@/lib/fees';
import type { Order } from '@/types';

export function OrderTimeline({ order }: { order: Order }) {
  return (
    <ol>
      {ORDER_STEPS.map((label, i) => {
        if (i === STEP.repHasIt && !isRepPoint(order.point)) return null;
        const done = i < order.step || order.step === STEP.received;
        const current = i === order.step && !done;
        return (
          <li key={label} aria-current={current ? 'step' : undefined} className="relative flex gap-4 pb-6 last:pb-0">
            {i < ORDER_STEPS.length - 1 && <span className={cn('absolute left-[13px] top-7 h-[calc(100%-1.75rem)] w-px transition-colors duration-500', i < order.step ? 'bg-ember' : 'bg-line')} />}
            <span className={cn('grid size-7 shrink-0 place-items-center rounded-full border transition-colors duration-500', done ? 'border-ember bg-ember text-white' : current ? 'border-ember bg-ember-wash' : 'border-line')}>
              {done ? <Check className="size-4" /> : current && <span className="size-2.5 animate-pulse rounded-full bg-ember" />}
            </span>
            <span className={cn('pt-0.5 text-[15px]', current ? 'font-semibold' : !done && 'text-ink-soft')}>
              {i === STEP.ready ? `Ready at ${order.point.replace(/ \(.*\)/, '')}` : label}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
