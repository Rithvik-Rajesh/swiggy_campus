import { FEAST } from '@/data/feast';
import { PARTNERS } from '@/data/restaurants';

/** Adds the student's vote, shortlists the top five shops and ranks them by weighted score. */
export function rankFeast(myVote: string | null) {
  const { weights: w } = FEAST;
  const shops = FEAST.shops
    .map((s) => ({ ...s, votes: s.votes + (myVote === s.restaurantId ? 1 : 0), restaurant: PARTNERS.find((r) => r.id === s.restaurantId)! }))
    .sort((a, b) => b.votes - a.votes);
  const maxVotes = shops[0].votes;
  const shortlist = shops.slice(0, 5).map((s) => ({
    ...s,
    score: w.votes * (s.votes / maxVotes) + w.discount * (s.bid / FEAST.maxDiscount)
      + w.rating * ((s.restaurant.rating - 3) / 2) + w.capacity * s.restaurant.capacity,
  }));
  return { shops, shortlist, ranked: [...shortlist].sort((a, b) => b.score - a.score) };
}
