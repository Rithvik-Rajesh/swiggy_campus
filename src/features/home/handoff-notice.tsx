import { DoorOpen, Moon } from 'lucide-react';
import { HANDOFF_RULES } from '@/data/campus';
import type { Clock } from '@/types';

export function HandoffNotice({ clock }: { clock: Clock }) {
  const rules = HANDOFF_RULES[clock];
  const Icon = clock === 'night' ? Moon : DoorOpen;
  return (
    <div className="flex gap-3.5 border-y border-line py-4">
      <Icon className="mt-0.5 size-5 shrink-0 text-ember" strokeWidth={1.75} />
      <div><p className="font-semibold">{rules.label}</p><p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{rules.detail}</p></div>
    </div>
  );
}
