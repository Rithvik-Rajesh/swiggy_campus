import { STEP } from '@/data/campus';
import { PARTNERS } from '@/data/restaurants';
import { changeQuantity, type CartLine } from '@/lib/cart';
import { isRepPoint } from '@/lib/fees';
import { fetchMenu, submitOrder } from '@/lib/swiggy-client';
import { log } from '@/store/console';
import type { Order, OrderSource, Quantities, Restaurant } from '@/types';
import type { Slice } from '../types';

export interface Cart { restaurantId: string | null; items: Quantities }
export interface NewOrder { restaurant: Restaurant; lines: CartLine[]; source: OrderSource; point: string; total: number; saved: number }

export interface OrderingSlice {
  /** Live restaurants seen so far, by id. Campus partners are static data. */
  liveRestaurants: Record<string, Restaurant>;
  cart: Cart;
  orders: Order[];
  rememberRestaurants: (restaurants: Restaurant[]) => void;
  loadMenu: (id: string) => Promise<void>;
  changeCart: (restaurantId: string, itemId: string, delta: number) => void;
  setCart: (cart: Cart) => void;
  placeOrder: (order: NewOrder) => Promise<string>;
  setOrderStep: (id: string, step: number) => void;
}

export const EMPTY_CART: Cart = { restaurantId: null, items: {} };

export const createOrderingSlice: Slice<OrderingSlice> = (set, get) => ({
  liveRestaurants: {},
  cart: EMPTY_CART,
  orders: [],
  rememberRestaurants: (restaurants) => set((s) => ({
    liveRestaurants: { ...s.liveRestaurants, ...Object.fromEntries(restaurants.map((r) => [r.id, { ...r, menu: r.menu.length ? r.menu : s.liveRestaurants[r.id]?.menu ?? [] }])) },
  })),
  loadMenu: async (id) => {
    const restaurant = get().liveRestaurants[id];
    if (!restaurant?.swiggyId || restaurant.menu.length) return;
    const menu = await fetchMenu(restaurant.swiggyId);
    set((s) => ({ liveRestaurants: { ...s.liveRestaurants, [id]: { ...restaurant, menu } } }));
  },
  changeCart: (restaurantId, itemId, delta) => set(({ cart }) => {
    const items = changeQuantity(cart.restaurantId === restaurantId ? cart.items : {}, itemId, delta);
    return { cart: Object.keys(items).length ? { restaurantId, items } : EMPTY_CART };
  }),
  setCart: (cart) => set({ cart }),
  placeOrder: async ({ restaurant, lines, source, point, total, saved }) => {
    const { orderId, dryRun } = await submitOrder(restaurant, Object.fromEntries(lines.map((l) => [l.item.id, l.quantity])));
    const order: Order = {
      id: orderId, restaurantId: restaurant.id, restaurantName: restaurant.name, photo: restaurant.photo, source, point, total, dryRun, step: 0,
      lines: lines.map((l) => ({ name: l.item.name, quantity: l.quantity, veg: l.item.veg })),
    };
    const rep = isRepPoint(point);
    const usesPass = rep && source !== 'feast' && !!get().pass && get().passLeft > 0;
    set((s) => ({
      orders: [order, ...s.orders],
      passLeft: usesPass ? s.passLeft - 1 : s.passLeft,
      passUsed: usesPass ? s.passUsed + 1 : s.passUsed,
      resaleItems: [...s.resaleItems, ...lines.filter((l) => l.item.sealed).map((l) => ({ id: `${orderId}:${l.item.id}`, name: l.item.name, photo: l.item.photo, original: l.item.price }))],
    }));
    get().track({ orders: 1, gmv: total, handoffs: rep ? 1 : 0, saved });
    return orderId;
  },
  setOrderStep: (id, step) => {
    if (step === STEP.repHasIt) log('campus', 'campus.rep.confirm_custody', { orderId: id, rep: 'Priya' }, 'custody logged');
    log('mock', 'track_food_order', { orderId: id }, `step ${step}`);
    set((s) => ({ orders: s.orders.map((o) => (o.id === id ? { ...o, step } : o)) }));
  },
});

export const findRestaurant = (live: Record<string, Restaurant>, id: string | null): Restaurant | undefined =>
  id ? PARTNERS.find((r) => r.id === id) ?? live[id] : undefined;
