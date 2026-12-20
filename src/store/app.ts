import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { Restaurant } from '@/types';
import { createCommunitySlice } from './slices/community';
import { createFeastSlice } from './slices/feast';
import { createOrderingSlice, findRestaurant } from './slices/ordering';
import { createRoomSlice } from './slices/room';
import { createScheduleSlice } from './slices/schedule';
import { createSessionSlice } from './slices/session';
import type { AppState } from './types';

/** Demo state survives a page refresh but ends with the browser tab. */
export const useApp = create<AppState>()(
  persist(
    (...a) => ({
      ...createSessionSlice(...a), ...createOrderingSlice(...a), ...createRoomSlice(...a),
      ...createScheduleSlice(...a), ...createFeastSlice(...a), ...createCommunitySlice(...a),
    }),
    {
      name: 'swiggy-campus', version: 1, skipHydration: true, storage: createJSONStorage(() => sessionStorage),
      partialize: ({ status: _status, ...rest }) => rest,
    },
  ),
);

export const useRestaurant = (id: string | null): Restaurant | undefined => useApp((s) => findRestaurant(s.liveRestaurants, id));

export function resetDemo() {
  useApp.persist.clearStorage();
  window.location.assign('/');
}
