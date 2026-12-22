'use client';
import { Check } from 'lucide-react';
import { toast } from 'sonner';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { PASSES } from '@/data/campus';
import { cn } from '@/lib/cn';
import { rupees } from '@/lib/format';
import { useApp } from '@/store/app';

export function PassScreen() {
  const { pass, passLeft, buyPass } = useApp();
  return (
    <Screen title="Campus Pass" description={pass ? `${pass.name} is active. ${passLeft} free hand-offs left this month.` : 'For people who order most nights.'} backHref="/more">
      {PASSES.map((p) => {
        const dark = p.id === 'owl';
        const active = pass?.id === p.id;
        const usedUp = active && passLeft === 0;
        return (
          <section key={p.id} className={cn('rounded-[2rem] p-6 shadow-lift', dark ? 'bg-ink text-ivory' : 'bg-ivory')}>
            <div className="flex items-baseline justify-between"><h2 className="display text-[1.75rem]">{p.name}</h2><p><span className="display text-2xl">{rupees(p.price)}</span> <span className="text-sm opacity-75">a month</span></p></div>
            <ul className="my-6 space-y-3 text-[15px]">{p.perks.map((perk) => <li key={perk} className="flex gap-3"><Check className={cn('mt-0.5 size-4.5 shrink-0', dark ? 'text-ember-wash' : 'text-ember')} />{perk}</li>)}</ul>
            <Button block disabled={active && !usedUp} variant={dark ? 'primary' : 'dark'} onClick={() => { buyPass(p.id); toast.success(`${p.name} is active`); }}>{usedUp ? `Renew ${p.name}` : active ? 'Active' : `Get ${p.name}`}</Button>
          </section>
        );
      })}
      <p className="text-sm text-ink-soft">Night Owl pays for itself after about 7 rep hand-offs. This is a demo, so no payment is taken.</p>
    </Screen>
  );
}
