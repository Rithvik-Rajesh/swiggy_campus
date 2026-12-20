import { changeQuantity } from '@/lib/cart';
import { log } from '@/store/console';
import type { Quantities } from '@/types';
import type { Slice } from '../types';

export interface Room {
  name: string; members: string[]; acting: number; restaurantId: string | null;
  /** One set of picks per member, in member order. */
  picks: Quantities[];
  payment: 'split' | 'one'; insightsAllowed: boolean; comboApplied: boolean;
}

export interface RoomSlice {
  room: Room;
  updateRoom: (changes: Partial<Room>) => void;
  chooseRoomRestaurant: (restaurantId: string) => void;
  changePick: (itemId: string, delta: number) => void;
  applyCombo: () => void;
  clearPicks: () => void;
}

const MEMBERS = ['You', 'Meera', 'Kabir', 'Zoya'];
const noPicks = () => MEMBERS.map(() => ({}));

export const createRoomSlice: Slice<RoomSlice> = (set, get) => ({
  room: { name: 'Room 302', members: MEMBERS, acting: 0, restaurantId: null, picks: noPicks(), payment: 'split', insightsAllowed: true, comboApplied: false },
  updateRoom: (changes) => set((s) => ({ room: { ...s.room, ...changes } })),
  chooseRoomRestaurant: (restaurantId) => {
    if (get().room.restaurantId !== restaurantId) get().updateRoom({ restaurantId, picks: noPicks(), comboApplied: false });
  },
  changePick: (itemId, delta) => {
    const { room, updateRoom } = get();
    updateRoom({ picks: room.picks.map((p, i) => (i === room.acting ? changeQuantity(p, itemId, delta) : p)) });
  },
  applyCombo: () => {
    log('campus', 'campus.offers.group_combo', { room: get().room.name, consent: get().room.insightsAllowed }, '12% off applied');
    get().updateRoom({ comboApplied: true });
  },
  clearPicks: () => get().updateRoom({ picks: noPicks(), comboApplied: false }),
});
