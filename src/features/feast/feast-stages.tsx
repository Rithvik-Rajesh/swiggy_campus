'use client';
import { useEffect, useState } from 'react';
import { StickyAction } from '@/components/layout/screen';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardTitle, Muted } from '@/components/ui/card';
import { FoodImage } from '@/components/ui/food-image';
import { ProgressBar } from '@/components/ui/progress-bar';
import { FEAST } from '@/data/feast';
import { PHOTOS } from '@/data/photos';
import { usePlaceOrder } from '@/features/checkout/use-place-order';
import type { rankFeast } from '@/lib/feast';
import { plural, rupees } from '@/lib/format';
import { useApp } from '@/store/app';
import { ShopRow } from './shop-row';

type Ranking = ReturnType<typeof rankFeast>;

export function PlanStage() {
  const setStage = useApp((s) => s.setFeastStage);
  return (
    <>
      <Card className="p-3">
        <FoodImage src={PHOTOS.dumBiryani} alt="" priority sizes="360px" className="aspect-[4/3] rounded-2xl" />
        <div className="p-3 pt-5">
          <CardTitle className="text-2xl">{FEAST.name}</CardTitle>
          <dl className="mt-4 grid grid-cols-2 gap-4 text-[15px]">
            {[['When', FEAST.date], ['Guests', FEAST.headcount], ['Budget', `${rupees(FEAST.budgetPerHead)} a head`], ['Collect at', FEAST.point]].map(([k, v]) => <div key={k}><dt className="text-sm text-ink-soft">{k}</dt><dd className="font-medium">{v}</dd></div>)}
          </dl>
          <Muted className="mt-5 border-t border-line pt-4">For feasts, the campus widens delivery from 3 km to 10 km, so kitchens farther away can take part.</Muted>
        </div>
      </Card>
      <StickyAction><Button size="lg" block onClick={() => setStage(1)}>Open voting</Button></StickyAction>
    </>
  );
}

export function VoteStage({ shops }: Ranking) {
  const { feast, castVote, setFeastStage } = useApp();
  return (
    <>
      <Card><CardTitle>Who should cook?</CardTitle><Muted className="mt-1">One vote per verified student.</Muted>
        <ul className="mt-2">
          {shops.map(({ restaurant, votes }) => (
            <ShopRow key={restaurant.id} restaurant={restaurant} detail={`${votes} votes${restaurant.outside ? ` · ${restaurant.km} km away` : ''}`}
              trailing={!feast.myVote ? <Button size="sm" variant="outline" aria-label={`Vote for ${restaurant.name}`} onClick={() => castVote(restaurant.id)}>Vote</Button> : feast.myVote === restaurant.id && <Badge tone="leaf">Your vote</Badge>}>
              <div className="mt-2"><ProgressBar value={votes / 70} /></div>
            </ShopRow>
          ))}
        </ul>
      </Card>
      <StickyAction><Button size="lg" block disabled={!feast.myVote} onClick={() => setFeastStage(2)}>{feast.myVote ? 'Close voting, invite the top 5' : 'Vote to continue'}</Button></StickyAction>
    </>
  );
}

export function BidStage({ shortlist }: Ranking) {
  const { feast, collectBids, setFeastStage } = useApp();
  /** Bids shown so far; null until bidding opens. */
  const [arrived, setArrived] = useState<number | null>(null);
  const total = shortlist.length;
  const bidding = arrived !== null && !feast.bidsIn;
  useEffect(() => {
    if (arrived === null || feast.bidsIn) return;
    const timer = setTimeout(() => (arrived === total ? collectBids() : setArrived(arrived + 1)), 650);
    return () => clearTimeout(timer);
  }, [arrived, total, feast.bidsIn, collectBids]);
  return (
    <>
      <Card><CardTitle>Five kitchens, {FEAST.slots} places</CardTitle><Muted className="mt-1">Each offers a discount it funds itself, up to {FEAST.maxDiscount}%.</Muted>
        <ul className="mt-2">{shortlist.map(({ restaurant, votes, bid }, i) => <ShopRow key={restaurant.id} restaurant={restaurant} detail={`${votes} votes · rated ${restaurant.rating}`} trailing={feast.bidsIn || (arrived ?? 0) > i ? <span className="display animate-enter text-xl text-ember-deep">{bid}% off</span> : <span className="text-sm text-ink-soft">{bidding ? 'Deciding…' : 'Invited'}</span>} />)}</ul>
      </Card>
      <StickyAction><Button size="lg" block disabled={bidding} onClick={() => (feast.bidsIn ? setFeastStage(3) : setArrived(0))}>{feast.bidsIn ? 'Pick the winners' : bidding ? `${arrived} of ${total} bids in` : 'Open bidding'}</Button></StickyAction>
    </>
  );
}

export function ResultStage({ ranked }: Ranking) {
  const { track, setFeastStage } = useApp();
  const { place, placing } = usePlaceOrder();
  const [winner] = ranked;
  const { weights: w } = FEAST;
  const deepest = Math.max(...ranked.map((r) => r.bid));
  const perHead = (price: number) => price * (1 - winner.bid / 100);
  // Every feast kitchen has at least one dish that fits the budget after its discount.
  const dish = winner.restaurant.menu.find((i) => perHead(i.price) <= FEAST.budgetPerHead)!;
  const full = dish.price * FEAST.headcount;
  const total = perHead(full);
  const order = () => place({ restaurant: winner.restaurant, lines: [{ item: dish, quantity: FEAST.headcount }], source: 'feast', point: `${FEAST.point} (campus rep)`, total, saved: 0 }, () => track({ saved: full - total }));
  return (
    <>
      <Card><CardTitle>The kitchens are chosen</CardTitle>
        <Muted className="mt-1">Scored {w.votes * 100}% votes, {w.discount * 100}% discount, {w.rating * 100}% rating and {w.capacity * 100}% capacity, so the deepest discount doesn’t win by default.</Muted>
        <ul className="mt-2">{ranked.map(({ restaurant, bid, score }, i) => <ShopRow key={restaurant.id} restaurant={restaurant} detail={`${bid}% off${bid === deepest ? ' (deepest)' : ''} · score ${score.toFixed(2)}`} trailing={i < FEAST.slots ? <Badge tone="leaf">Selected</Badge> : <Badge>Not this time</Badge>} />)}</ul>
      </Card>
      <Button variant="quiet" block onClick={() => setFeastStage(0)}>Plan another feast</Button>
      <StickyAction>
        <Button size="lg" block disabled={placing} onClick={order}>{placing ? 'Placing order…' : `Order ${plural(FEAST.headcount, 'meal')} · ${rupees(total)}`}</Button>
        <Muted className="mt-2 text-center">{dish.name} from {winner.restaurant.name}, {rupees(total / FEAST.headcount)} a head</Muted>
      </StickyAction>
    </>
  );
}
