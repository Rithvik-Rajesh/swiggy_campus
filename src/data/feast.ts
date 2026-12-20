/** Students vote, shortlisted shops bid a discount, and winners are picked by weighted score. */
export const FEAST = {
  name: 'Block C Farewell Dinner', date: 'Saturday, 8:30 PM', headcount: 80, budget: '₹250 a head',
  point: 'Gate 2 Collection Desk', slots: 3, maxDiscount: 30,
  shops: [
    { restaurantId: 'r9', votes: 61, bid: 8 }, { restaurantId: 'r8', votes: 54, bid: 15 }, { restaurantId: 'r1', votes: 48, bid: 12 },
    { restaurantId: 'r5', votes: 33, bid: 18 }, { restaurantId: 'r4', votes: 21, bid: 28 }, { restaurantId: 'r2', votes: 17, bid: 10 },
  ],
  weights: { votes: 0.35, discount: 0.25, rating: 0.2, capacity: 0.2 },
};
