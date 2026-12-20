'use client';
import { ChartNoAxesColumn, ChevronRight, Gavel, ReceiptText, ShoppingBasket, SlidersHorizontal, Ticket, type LucideIcon } from 'lucide-react';
import Link from 'next/link';
import type { ReactNode } from 'react';
import { Screen } from '@/components/layout/screen';
import { useApp } from '@/store/app';
import { useConsole } from '@/store/console';

const Row = ({ icon: Icon, title, detail }: { icon: LucideIcon; title: string; detail: ReactNode }) => (
  <span className="flex w-full items-center gap-4 py-5 text-left">
    <Icon className="size-6 shrink-0 text-ember" strokeWidth={1.5} />
    <span className="min-w-0 flex-1"><span className="display block text-xl">{title}</span><span className="mt-0.5 block text-sm text-ink-soft">{detail}</span></span>
    <ChevronRight className="size-5 text-ink-soft" strokeWidth={1.5} />
  </span>
);

export function MoreScreen() {
  const pass = useApp((s) => s.pass);
  const openPanel = useConsole((s) => s.setPanelOpen);
  const links = [
    { href: '/more/bids', icon: Gavel, title: 'Bid Board', detail: 'Sealed food from other students' },
    { href: '/more/pass', icon: Ticket, title: 'Campus Pass', detail: pass ? `${pass.name} is active` : 'Save on hand-offs and delivery' },
    { href: '/more/market', icon: ShoppingBasket, title: 'Hostel Market', detail: 'Snacks from your block’s locker' },
    { href: '/orders', icon: ReceiptText, title: 'Your orders', detail: 'Track and look back' },
    { href: '/more/metrics', icon: ChartNoAxesColumn, title: 'Pilot metrics', detail: 'Counts from this demo session' },
  ];
  return (
    <Screen title="More on campus">
      <ul className="divide-y divide-line border-y border-line">
        {links.map(({ href, ...row }) => <li key={href}><Link href={href} className="block"><Row {...row} /></Link></li>)}
        <li><button type="button" onClick={() => openPanel(true)} className="w-full"><Row icon={SlidersHorizontal} title="Demo controls" detail="Campus time, Swiggy account and activity" /></button></li>
      </ul>
    </Screen>
  );
}
