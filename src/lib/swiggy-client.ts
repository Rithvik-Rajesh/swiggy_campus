import { log } from '@/store/console';
import type { MenuItem, Quantities, Restaurant } from '@/types';

/** Calls a Swiggy tool through our own API route and records it in the demo console. */
async function call<T>(tool: string, args: object, summarize: (result: T) => string): Promise<T> {
  const settle = log('live', tool, args);
  try {
    const res = await fetch('/api/swiggy', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool, args }) });
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    settle('ok', summarize(json.result));
    return json.result;
  } catch (e) {
    settle('error', (e as Error).message);
    throw e;
  }
}

export const searchLive = (query: string) =>
  call<Restaurant[]>('search_restaurants', { query }, (r) => `${r.length} restaurants`);

export const fetchMenu = (swiggyId: string) =>
  call<MenuItem[]>('get_restaurant_menu', { swiggyId }, (r) => `${r.length} items`);

/** Replaces the Swiggy cart with exactly these items. Returns Swiggy's own total for live restaurants. */
export async function syncCart(restaurant: Restaurant, items: Quantities): Promise<number | null> {
  if (!restaurant.live) {
    log('mock', 'update_food_cart', { restaurantId: restaurant.id, items }, 'cart updated');
    return null;
  }
  const { toPay } = await call<{ toPay: number | null }>('update_food_cart', {
    swiggyId: restaurant.swiggyId, restaurantName: restaurant.name,
    items: restaurant.menu.filter((i) => items[i.id]).map((i) => ({ swiggyId: i.swiggyId, quantity: items[i.id] })),
  }, (r) => `to pay ₹${r.toPay ?? '?'}`);
  return toPay;
}

/** Live failures are thrown, never replaced by a mock order, so nobody thinks food is coming when it is not. */
export async function submitOrder(restaurant: Restaurant, items: Quantities): Promise<{ orderId: string; dryRun: boolean }> {
  await syncCart(restaurant, items);
  if (restaurant.live) return call('place_food_order', {}, (r) => `${r.orderId}${r.dryRun ? ' (dry run, nothing charged)' : ''}`);
  const orderId = `SWG${Date.now().toString().slice(-6)}`;
  log('mock', 'place_food_order', { restaurantId: restaurant.id }, `${orderId} placed`);
  return { orderId, dryRun: true };
}
