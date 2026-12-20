import { cn } from '@/lib/cn';
import { FEAST_STAGES } from '@/store/slices/feast';

export const FeastStepper = ({ stage }: { stage: number }) => (
  <ol className="grid grid-cols-4 gap-2">
    {FEAST_STAGES.map((name, i) => (
      <li key={name} aria-current={i === stage ? 'step' : undefined} className={cn('border-t-2 pt-2 text-sm transition-colors', i <= stage ? 'border-ember' : 'border-line text-ink-soft', i === stage && 'font-semibold')}>{name}</li>
    ))}
  </ol>
);
