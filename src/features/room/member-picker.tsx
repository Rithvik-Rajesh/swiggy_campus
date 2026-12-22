import { cn } from '@/lib/cn';
import type { Quantities } from '@/types';

const TINTS = ['bg-ember-wash text-ember-deep', 'bg-leaf-wash text-leaf', 'bg-wine-wash text-wine', 'bg-cream-deep text-ink'];
interface Props { members: string[]; picks: Quantities[]; selected: number; onSelect: (index: number) => void }

export const MemberPicker = ({ members, picks, selected, onSelect }: Props) => (
  <div className="grid grid-cols-4 gap-3">
    {members.map((name, i) => {
      const count = Object.values(picks[i]).reduce((a, b) => a + b, 0);
      return (
        <button key={name} type="button" aria-pressed={i === selected} onClick={() => onSelect(i)} className="flex flex-col items-center gap-2">
          <span className={cn('display relative grid size-16 place-items-center rounded-full text-2xl transition', TINTS[i % TINTS.length], i === selected && 'ring-2 ring-ember ring-offset-3 ring-offset-cream')}>
            {name[0]}
            {count > 0 && <span className="absolute -right-1 -top-1 grid size-6 place-items-center rounded-full bg-ember font-sans text-xs font-bold text-white">{count}</span>}
          </span>
          <span className={cn('text-sm', i === selected ? 'font-semibold' : 'text-ink-soft')}>{name}</span>
        </button>
      );
    })}
  </div>
);
