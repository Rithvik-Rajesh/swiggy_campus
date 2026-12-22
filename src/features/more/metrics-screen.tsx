'use client';
import { Screen } from '@/components/layout/screen';
import { rupees } from '@/lib/format';
import { useApp } from '@/store/app';

export function MetricsScreen() {
  const m = useApp((s) => s.metrics);
  const tiles: [string, number][] = [
    ['Orders', m.orders], ['Rep hand-offs', m.handoffs], ['Room orders', m.rooms], ['Meals booked', m.scheduled], ['Feast votes', m.votes], ['Bids placed', m.bids],
  ];
  return (
    <Screen title="Pilot metrics" description="Counted live from this session" backHref="/more">
      <section className="rounded-3xl bg-ink p-6 text-ivory shadow-lift">
        <h2 className="text-sm text-ivory/75">Order value</h2>
        <p className="display mt-1 text-[2.75rem] tabular-nums">{rupees(m.gmv)}</p>
        <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-ivory/15 pt-4">
          <div><dt className="text-sm text-ivory/75">Average order</dt><dd className="display mt-0.5 text-xl tabular-nums">{m.orders ? rupees(m.gmv / m.orders) : '–'}</dd></div>
          <div><dt className="text-sm text-ivory/75">Student savings</dt><dd className="display mt-0.5 text-xl tabular-nums">{rupees(m.saved)}</dd></div>
        </dl>
      </section>
      <dl className="grid grid-cols-2 gap-3">
        {tiles.map(([label, value]) => <div key={label} className="flex flex-col-reverse rounded-3xl bg-ivory p-5 shadow-lift"><dt className="mt-1 text-sm text-ink-soft">{label}</dt><dd className="display text-3xl tabular-nums">{value}</dd></div>)}
      </dl>
    </Screen>
  );
}
