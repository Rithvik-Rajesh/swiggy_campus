import type { Clock, MealName, Pass } from '@/types';

export const CAMPUS = { name: 'Greenfield Institute of Technology', hostel: 'Block C Hostel', locker: 'Block C locker' };

export const HANDOFF_RULES: Record<Clock, { time: string; label: string; detail: string; points: string[] }> = {
  evening: {
    time: '8:30 PM', label: 'Gate hand-off open', detail: 'Collect at the Gate 2 desk till 11:30 PM, or have a campus rep drop it at Block C.',
    points: ['Gate 2 Collection Desk', 'Block C Common Room (campus rep)'],
  },
  night: {
    time: '11:45 PM', label: 'Rep hand-off only', detail: 'Hostel entry is closed. A verified rep hands over orders at Gate 2 till 1:00 AM.',
    points: ['Gate 2 Collection Desk (campus rep)'],
  },
};

/** The demo is set on a Saturday. */
export const DEMO_TODAY = 'Sat';
/** Every night has a kitchen that serves a full meal, not just snacks. */
export const ROTA = [
  { day: 'Mon', restaurantId: 'r2', serves: 'Full meal' }, { day: 'Tue', restaurantId: 'r1', serves: 'Full meal' },
  { day: 'Wed', restaurantId: 'r6', serves: 'Full meal' }, { day: 'Thu', restaurantId: 'r1', serves: 'Full meal' },
  { day: 'Fri', restaurantId: 'r2', serves: 'Full meal' }, { day: 'Sat', restaurantId: 'r6', serves: 'Full meal' },
  { day: 'Sun', restaurantId: 'r1', serves: 'Full meal' },
];

export const PASSES: Pass[] = [
  { id: 'owl', name: 'Night Owl', price: 99, handoffs: 8, perks: ['8 free rep hand-offs a month', '₹15 off delivery on After Hours orders', 'Priority for rota restaurants'] },
  { id: 'plus', name: 'Campus Plus', price: 199, handoffs: 20, perks: ['20 free rep hand-offs a month', 'Free delivery on scheduled meals', 'Early access to Feast voting'] },
];

export const MEALS: Record<MealName, { cutoff: string; closedAtNight?: boolean; slots: string[] }> = {
  Breakfast: { cutoff: '9:00 PM tonight', closedAtNight: true, slots: ['7:30 AM', '8:00 AM'] },
  Lunch: { cutoff: '9:00 AM tomorrow', slots: ['12:30 PM', '1:00 PM', '1:30 PM'] },
  Dinner: { cutoff: '4:00 PM tomorrow', slots: ['7:30 PM', '8:30 PM'] },
};

export const ORDER_STEPS = ['Order placed', 'Restaurant is preparing', 'Picked up by Swiggy partner', 'Reached campus gate', 'Rep scanned and took custody', 'Ready to collect', 'Received'];
export const STEP = { atGate: 3, repHasIt: 4, ready: 5, received: 6 } as const;
