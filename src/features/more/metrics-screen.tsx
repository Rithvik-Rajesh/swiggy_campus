'use client';
import { Screen } from '@/components/layout/screen';
import { rupees } from '@/lib/format';
import { useApp } from '@/store/app';

export function MetricsScreen() {
  const m = useApp((s) => s.metrics);
  const rows: [string, string | number][] = [
    ['Orders placed', m.orders], ['Order value', rupees(m.gmv)], ['Campus hand-offs', m.handoffs], ['Rooms ordered', m.rooms],
    ['Meals booked', m.scheduled], ['Feast votes', m.votes], ['Bids placed', m.bids], ['Student savings', rupees(m.saved)],
  ];
  return (
    <Screen title="Pilot metrics" description="Counted from this demo session." backHref="/more">
      <dl className="divide-y divide-line border-y border-line">{rows.map(([label, value]) => <div key={label} className="flex items-baseline justify-between py-4"><dt className="text-ink-soft">{label}</dt><dd className="display text-2xl tabular-nums">{value}</dd></div>)}</dl>
    </Screen>
  );
}
