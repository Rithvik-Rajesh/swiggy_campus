'use client';
import { useEffect } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { FoodImage } from '@/components/ui/food-image';
import { countdown, plural, rupees } from '@/lib/format';
import { useApp } from '@/store/app';
import { topBid } from '@/store/slices/community';
import type { Listing } from '@/types';

const BID_STEP = 5;

export function ListingCard({ listing: l, now }: { listing: Listing; now: number }) {
  const { placeBid, closeListing } = useApp();
  const expired = now >= l.endsAt;
  useEffect(() => { if (expired && !l.closed) closeListing(l.id); }, [expired, l.closed, l.id, closeListing]);

  const top = topBid(l);
  const current = top?.amount ?? l.start;
  const next = top ? Math.min(current + BID_STEP, l.original) : l.start;
  const bid = () => { placeBid(l.id, next); toast.success(`You lead with ${rupees(next)}`); };
  const leading = top?.who === 'You';

  return (
    <li className="rounded-[2rem] bg-ivory p-3 shadow-lift">
      <div className="relative">
        <FoodImage src={l.photo} alt="" sizes="360px" className="aspect-[16/9] rounded-3xl" />
        <Badge tone="glass" className="absolute right-3 top-3 tabular-nums">{l.closed ? 'Closed' : `${countdown(l.endsAt - now)} left`}</Badge>
      </div>
      <div className="p-2.5 pt-4">
        <div className="flex items-start justify-between gap-4">
          <div><h3 className="display text-xl">{l.title}</h3><p className="mt-1 text-sm text-ink-soft">{l.mine ? 'Your listing' : l.seller} · paid {rupees(l.original)}</p></div>
          <div className="shrink-0 text-right"><p className="display text-2xl tabular-nums">{rupees(current)}</p><p className="text-sm text-ink-soft">{l.bids.length ? plural(l.bids.length, 'bid') : 'Starting price'}</p></div>
        </div>
        <div className="mt-4">
          {l.closed
            ? <Badge tone={l.winner ? 'leaf' : 'neutral'}>{l.winner ? `Won by ${l.winner}` : 'Ended with no bids'}</Badge>
            : <div className="flex gap-2">
                {!l.mine && <Button className="flex-1" disabled={leading || current >= l.original} onClick={bid}>{leading ? 'You’re leading' : current >= l.original ? 'At the price cap' : `Bid ${rupees(next)}`}</Button>}
                <Button variant="outline" className={l.mine ? 'flex-1' : undefined} onClick={() => closeListing(l.id)}>End now (demo)</Button>
              </div>}
        </div>
      </div>
    </li>
  );
}
