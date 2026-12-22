'use client';
import { BatteryFull, SignalHigh, Wifi } from 'lucide-react';
import { HANDOFF_RULES } from '@/data/campus';
import { useApp } from '@/store/app';

/** Phone status bar inside the device frame. Real phones show their own. */
export function StatusBar() {
  const time = HANDOFF_RULES[useApp((s) => s.clock)].time.replace(/ [AP]M/, '');
  return (
    <div aria-hidden className="hidden h-11 shrink-0 items-center justify-between px-8 pt-1.5 text-[15px] font-semibold tabular-nums md:flex">
      {time}<span className="flex items-center gap-1.5"><SignalHigh className="size-4" strokeWidth={2.5} /><Wifi className="size-4" strokeWidth={2.25} /><BatteryFull className="size-5" /></span>
    </div>
  );
}
