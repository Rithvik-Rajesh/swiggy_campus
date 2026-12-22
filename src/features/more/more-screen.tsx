'use client';
import { ChartNoAxesColumn, ChevronRight, Gavel, ReceiptText, ShoppingBasket, SlidersHorizontal, Ticket, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Screen } from '@/components/layout/screen';
import { Section } from '@/components/ui/section';
import { useApp } from '@/store/app';
import { useConsole } from '@/store/console';

interface Item { icon: LucideIcon; title: string; detail: ReactNode; href?: string; onClick?: () => void }

const Row = ({ icon: Icon, title, detail }: Item) => (
  <span className="flex w-full items-center gap-4 px-4 py-4 text-left">
    <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ember-wash text-ember-deep"><Icon className="size-5" strokeWidth={1.75} /></span>
    <span className="min-w-0 flex-1"><span className="block font-semibold">{title}</span><span className="mt-0.5 block text-sm text-ink-soft">{detail}</span></span>
    <ChevronRight className="size-5 text-ink-soft" strokeWidth={1.5} />
  </span>
);

const Group = ({ title, items }: { title: string; items: Item[] }) => (
  <Section title={title}>
    <ul className="divide-y divide-line/70 overflow-hidden rounded-3xl bg-ivory shadow-lift">
      {items.map((item) => <li key={item.title}>{item.href ? <Link href={item.href} className="block"><Row {...item} /></Link> : <button type="button" onClick={item.onClick} className="w-full"><Row {...item} /></button>}</li>)}
    </ul>
  </Section>
);

export function MoreScreen() {
  const pass = useApp((s) => s.pass);
  const openPanel = useConsole((s) => s.setPanelOpen);
  return (
    <Screen title="More on campus" className="space-y-8">
      <Group title="For you" items={[
        { href: '/orders', icon: ReceiptText, title: 'Your orders', detail: 'Track and look back' },
        { href: '/more/pass', icon: Ticket, title: 'Campus Pass', detail: pass ? `${pass.name} is active` : 'Save on hand-offs and delivery' },
        { href: '/more/bids', icon: Gavel, title: 'Bid Board', detail: 'Sealed food from other students' },
        { href: '/more/market', icon: ShoppingBasket, title: 'Hostel Market', detail: 'Snacks from your block’s locker' },
      ]} />
      <Group title="Pilot team" items={[
        { href: '/more/metrics', icon: ChartNoAxesColumn, title: 'Pilot metrics', detail: 'Orders, value and savings' },
        { onClick: () => openPanel(true), icon: SlidersHorizontal, title: 'Demo controls', detail: 'Campus time, Swiggy account and activity' },
      ]} />
    </Screen>
  );
}
