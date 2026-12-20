import { log } from '@/store/console';
import type { MealName } from '@/types';
import type { Slice } from '../types';

export interface ScheduledMeal { id: string; meal: MealName; slot: string; restaurantId: string; restaurantName: string; itemName: string; photo?: string }

export interface ScheduleSlice {
  scheduled: ScheduledMeal[];
  /** Portions booked per "restaurant|meal|slot". */
  demand: Record<string, number>;
  scheduleMeal: (meal: Omit<ScheduledMeal, 'id'>) => void;
  cancelMeal: (id: string) => void;
}

export const demandKey = (m: Pick<ScheduledMeal, 'restaurantId' | 'meal' | 'slot'>) => `${m.restaurantId}|${m.meal}|${m.slot}`;

export const createScheduleSlice: Slice<ScheduleSlice> = (set, get) => ({
  scheduled: [],
  demand: { 'r2|Breakfast|7:30 AM': 11, 'r1|Lunch|1:00 PM': 18 },
  scheduleMeal: (meal) => {
    const key = demandKey(meal);
    log('campus', 'campus.schedule_meal', { restaurant: meal.restaurantId, meal: meal.meal, slot: meal.slot }, 'demand +1 for vendor');
    set((s) => ({ scheduled: [...s.scheduled, { ...meal, id: crypto.randomUUID() }], demand: { ...s.demand, [key]: (s.demand[key] ?? 0) + 1 } }));
    get().track({ scheduled: 1 });
  },
  cancelMeal: (id) => {
    const meal = get().scheduled.find((m) => m.id === id);
    if (!meal) return;
    const key = demandKey(meal);
    set((s) => ({ scheduled: s.scheduled.filter((m) => m.id !== id), demand: { ...s.demand, [key]: s.demand[key] - 1 } }));
    get().track({ scheduled: -1 });
  },
});
