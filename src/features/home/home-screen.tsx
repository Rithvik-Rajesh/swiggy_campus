'use client';
import { MapPin, Moon, ReceiptText, SearchX, WifiOff } from 'lucide-react';
import Link from 'next/link';
import { useState } from 'react';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Chip } from '@/components/ui/chip';
import { EmptyState } from '@/components/ui/empty-state';
import { Section } from '@/components/ui/section';
import { Skeleton } from '@/components/ui/skeleton';
import { CAMPUS } from '@/data/campus';
import { NEARBY_PARTNERS } from '@/data/restaurants';
import { RestaurantCard } from '@/features/restaurant/restaurant-card';
import { useApp } from '@/store/app';
import type { Restaurant } from '@/types';
import { FeastBanner } from './feast-banner';
import { HandoffNotice } from './handoff-notice';
import { RotaRail } from './rota-rail';
import { SearchBar } from './search-bar';
import { useLiveSearch } from './use-live-search';

const CRAVINGS = ['Biryani', 'Dosa', 'Pizza', 'Burger', 'Rolls', 'Cake', 'Kebab'];
const matches = (r: Restaurant, query: string) =>
  [r.name, r.cuisine, ...r.menu.map((i) => i.name)].join(' ').toLowerCase().includes(query.toLowerCase());

export function HomeScreen() {
  const clock = useApp((s) => s.clock);
  const hasOrders = useApp((s) => s.orders.length > 0);
  const [query, setQuery] = useState('');
  const [afterHours, setAfterHours] = useState(false);
  const live = useLiveSearch(query || CRAVINGS[0]);
  const lateOnly = afterHours || clock === 'night';
  const partners = NEARBY_PARTNERS.filter((r) => r.open[clock] && (!lateOnly || r.open.night) && (!query || matches(r, query)));

  return (
    <Screen className="space-y-7 pt-6">
      <header>
        <div className="mb-6 flex items-center justify-between gap-3">
          <p className="flex min-w-0 items-center gap-2.5">
            <MapPin className="size-5 shrink-0 text-ember" strokeWidth={1.75} />
            <span className="min-w-0"><span className="block font-semibold leading-tight">{CAMPUS.hostel}</span><span className="block truncate text-sm text-ink-soft">{CAMPUS.name}</span></span>
          </p>
          {hasOrders && <Link href="/orders" aria-label="Your orders" className="grid size-11 shrink-0 place-items-center rounded-full bg-ivory shadow-lift"><ReceiptText className="size-5" strokeWidth={1.75} /></Link>}
        </div>
        <h1 className="display mb-5 text-[2.6rem]">{clock === 'night' ? 'Still up? Eat well.' : 'What’s for dinner?'}</h1>
        <SearchBar onSearch={setQuery} />
        <div className="rail mt-4 !gap-2 !pb-0">
          <Chip icon={Moon} selected={lateOnly} disabled={clock === 'night'} onClick={() => setAfterHours(!afterHours)}>After hours</Chip>
          {CRAVINGS.map((c) => <Chip key={c} selected={query === c} onClick={() => setQuery(query === c ? '' : c)}>{c}</Chip>)}
        </div>
      </header>

      {!query && <><FeastBanner /><HandoffNotice clock={clock} /></>}

      <Section title={lateOnly ? 'Campus partners open late' : 'Campus partners'} description="They deliver straight to the gate or your block.">
        {partners.length
          ? <div className="rail">{partners.map((r) => <RestaurantCard key={r.id} restaurant={r} layout="compact" note={lateOnly ? r.nightNote : undefined} />)}</div>
          : <EmptyState icon={SearchX} title={`No partner serves “${query}”${lateOnly ? ' this late' : ''}`}>Try another dish.</EmptyState>}
      </Section>

      {!query && <Section title="The late-night rota" description="One kitchen stays open after the mess closes."><RotaRail /></Section>}

      {live.connected && (
        <Section title={query ? `“${query}” near you` : 'Near you on Swiggy'} description={lateOnly ? 'Open right now. Check closing times before a late order.' : undefined}>
          {live.loading && <div className="space-y-5"><Skeleton className="h-56" /><Skeleton className="h-56" /></div>}
          {live.error && <EmptyState icon={WifiOff} title="Swiggy didn't respond"><p className="mb-4">{live.error}</p><Button size="sm" onClick={live.retry}>Try again</Button></EmptyState>}
          {!live.loading && !live.error && !live.restaurants.length && <EmptyState icon={SearchX} title="Nothing open nearby">Try another dish.</EmptyState>}
          <div className="space-y-7">{live.restaurants.map((r) => <RestaurantCard key={r.id} restaurant={r} />)}</div>
        </Section>
      )}
    </Screen>
  );
}
