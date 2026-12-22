import { DoorOpen, Moon } from 'lucide-react';
import { HANDOFF_RULES } from '@/data/campus';
import type { Clock } from '@/types';

export function HandoffNotice({ clock }: { clock: Clock }) {
  const rules = HANDOFF_RULES[clock];
  const Icon = clock === 'night' ? Moon : DoorOpen;
  return (
    <div className="flex gap-3.5 rounded-3xl border border-line/80 p-4">
      <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-leaf-wash text-leaf"><Icon className="size-5" strokeWidth={1.75} /></span>
      <div><p className="font-semibold">{rules.label}</p><p className="mt-0.5 text-sm leading-relaxed text-ink-soft">{rules.detail}</p></div>
    </div>
  );
}
