'use client';
import { CalendarClock, House, LayoutGrid, PartyPopper, UsersRound } from 'lucide-react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/cn';

const TABS = [
  { href: '/', label: 'Home', icon: House }, { href: '/rooms', label: 'Rooms', icon: UsersRound }, { href: '/feast', label: 'Feast', icon: PartyPopper },
  { href: '/schedule', label: 'Schedule', icon: CalendarClock }, { href: '/more', label: 'More', icon: LayoutGrid },
];
export const isTabRoot = (path: string) => TABS.some((t) => t.href === path);

export function BottomNav() {
  const path = usePathname();
  return (
    <nav aria-label="Main" className="absolute inset-x-4 bottom-4 z-30 flex rounded-[1.75rem] bg-ivory/95 p-1.5 shadow-float backdrop-blur">
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn('relative flex h-14 flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors', active ? 'text-ember-deep' : 'text-ink-soft')}>
            {active && <motion.span layoutId="tab" className="absolute inset-0 rounded-[1.4rem] bg-ember-wash" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
            <Icon className="relative size-5" strokeWidth={1.75} /><span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
