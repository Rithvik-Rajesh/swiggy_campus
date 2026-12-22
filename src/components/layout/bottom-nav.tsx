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
    <nav aria-label="Main" className="z-30 flex shrink-0 border-t border-line/70 bg-ivory px-2 pb-[max(0.5rem,env(safe-area-inset-bottom))] pt-1.5">
      {TABS.map(({ href, label, icon: Icon }) => {
        const active = path === href;
        return (
          <Link key={href} href={href} aria-current={active ? 'page' : undefined} className={cn('relative flex h-14 flex-1 flex-col items-center justify-start gap-1.5 pt-2.5 text-[11px] font-semibold transition-colors', active ? 'text-ember-deep' : 'text-ink-soft')}>
            {active && <motion.span layoutId="tab" className="absolute top-1 h-8 w-15 rounded-full bg-ember-wash" transition={{ type: 'spring', bounce: 0.2, duration: 0.5 }} />}
            <Icon className="relative size-5" strokeWidth={1.75} /><span className="relative">{label}</span>
          </Link>
        );
      })}
    </nav>
  );
}
