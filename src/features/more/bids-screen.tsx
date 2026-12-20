'use client';
import { toast } from 'sonner';
import { PackageCheck } from 'lucide-react';
import { Screen } from '@/components/layout/screen';
import { Button } from '@/components/ui/button';
import { Muted } from '@/components/ui/card';
import { EmptyState } from '@/components/ui/empty-state';
import { FoodImage } from '@/components/ui/food-image';
import { Section } from '@/components/ui/section';
import { rupees } from '@/lib/format';
import { useNow } from '@/lib/use-now';
import { useApp } from '@/store/app';
import { MAX_LISTINGS } from '@/store/slices/community';
import { ListingCard } from './listing-card';

export function BidsScreen() {
  const { listings, resaleItems, listItem, clock } = useApp();
  const now = useNow();
  const mine = listings.filter((l) => l.mine).length;
  return (
    <Screen title="Bid Board" description={clock === 'night' ? 'Most kitchens are closed. These aren’t. Collect at Gate 2 till 1:00 AM.' : 'Sealed food from other students, for less.'} backHref="/more" className="space-y-7">
      <ul className="space-y-5">{listings.map((l) => <ListingCard key={l.id} listing={l} now={now} />)}</ul>
      <Section title="Sell something you bought" description={`${mine} of ${MAX_LISTINGS} listings used`}>
        {!resaleItems.length && <EmptyState icon={PackageCheck} title="Nothing to list">Sealed items from your orders show up here.</EmptyState>}
        <ul className="space-y-3">
          {resaleItems.map((i) => (
            <li key={i.id} className="flex items-center gap-4 rounded-3xl bg-ivory p-3 shadow-lift">
              <FoodImage src={i.photo} alt="" sizes="64px" className="size-16 shrink-0 rounded-2xl" />
              <p className="min-w-0 flex-1 font-semibold">{i.name}</p>
              <Button size="sm" disabled={mine >= MAX_LISTINGS} onClick={() => { listItem(i.id); toast.success('Listed for 10 minutes'); }}>List at {rupees(i.original / 2)}</Button>
            </li>
          ))}
        </ul>
      </Section>
      <Muted>Only sealed, in-date food. Bids never go above the original price.</Muted>
    </Screen>
  );
}
