import { PASSES } from '@/data/campus';
import { createListings, MARKET } from '@/data/community';
import { PHOTOS } from '@/data/photos';
import { changeQuantity } from '@/lib/cart';
import { rupees } from '@/lib/format';
import { log } from '@/store/console';
import type { Listing, Pass, Quantities } from '@/types';
import type { Slice } from '../types';

export interface ResaleItem { id: string; name: string; photo?: string; original: number }
export const MAX_LISTINGS = 2;

export interface CommunitySlice {
  listings: Listing[];
  resaleItems: ResaleItem[];
  pass: Pass | null;
  passLeft: number;
  /** Free hand-offs used this month. Carried across plan changes so switching never refills them. */
  passUsed: number;
  marketStock: Quantities;
  marketCart: Quantities;
  placeBid: (listingId: string, amount: number) => void;
  closeListing: (listingId: string) => void;
  listItem: (resaleId: string) => void;
  buyPass: (id: Pass['id']) => void;
  changeMarketCart: (itemId: string, delta: number) => void;
  orderMarket: () => number;
}

const patch = (listings: Listing[], id: string, change: (l: Listing) => Partial<Listing>) =>
  listings.map((l) => (l.id === id ? { ...l, ...change(l) } : l));
export const topBid = (l: Listing) => l.bids.reduce<Listing['bids'][number] | undefined>((top, b) => (!top || b.amount > top.amount ? b : top), undefined);

export const createCommunitySlice: Slice<CommunitySlice> = (set, get) => ({
  listings: createListings(),
  resaleItems: [{ id: 'starter', name: 'Tiramisu Cup', photo: PHOTOS.tiramisu, original: 140 }],
  pass: null,
  passLeft: 0,
  passUsed: 0,
  marketStock: Object.fromEntries(MARKET.map((i) => [i.id, i.stock])),
  marketCart: {},
  placeBid: (id, amount) => {
    log('campus', 'campus.bidboard.bid', { item: id, amount }, 'highest bid');
    set((s) => ({ listings: patch(s.listings, id, (l) => ({ bids: [...l.bids, { who: 'You', amount }] })) }));
    get().track({ bids: 1 });
  },
  closeListing: (id) => {
    const listing = get().listings.find((l) => l.id === id);
    if (!listing || listing.closed) return;
    const winner = topBid(listing)?.who;
    log('campus', 'campus.bidboard.close', { item: id }, winner ? `winner ${winner}` : 'no bids');
    set((s) => ({ listings: patch(s.listings, id, () => ({ closed: true, winner })) }));
  },
  listItem: (resaleId) => set((s) => {
    const item = s.resaleItems.find((i) => i.id === resaleId);
    if (!item || s.listings.filter((l) => l.mine).length >= MAX_LISTINGS) return s;
    const listing: Listing = {
      id: `mine-${resaleId}`, title: item.name, photo: item.photo, original: item.original, start: Math.round(item.original / 2),
      seller: 'You', endsAt: Date.now() + 10 * 60_000, bids: [], closed: false, mine: true,
    };
    return { listings: [listing, ...s.listings], resaleItems: s.resaleItems.filter((i) => i.id !== resaleId) };
  }),
  buyPass: (id) => {
    const pass = PASSES.find((p) => p.id === id)!;
    log('campus', 'campus.pass.purchase', { plan: id }, 'active');
    const { pass: current, passLeft, passUsed } = get();
    if (current?.id === id && passLeft > 0) return;
    const used = current?.id === id ? 0 : passUsed; // buying the same plan again is a renewal
    set({ pass, passUsed: used, passLeft: Math.max(0, pass.handoffs - used) });
  },
  changeMarketCart: (id, delta) => set((s) => ({ marketCart: changeQuantity(s.marketCart, id, delta) })),
  orderMarket: () => {
    const { marketCart, marketStock, track } = get();
    const total = MARKET.reduce((s, i) => s + i.price * (marketCart[i.id] ?? 0), 0);
    log('campus', 'campus.marketplace.order', { block: 'C', items: marketCart }, `${rupees(total)}, locker pickup`);
    set({ marketCart: {}, marketStock: Object.fromEntries(Object.entries(marketStock).map(([id, n]) => [id, n - (marketCart[id] ?? 0)])) });
    track({ orders: 1, gmv: total });
    return total;
  },
});
