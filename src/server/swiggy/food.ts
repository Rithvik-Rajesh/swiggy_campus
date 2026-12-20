import 'server-only';
import type { MenuItem, Restaurant } from '@/types';
import { ALLOW_REAL_ORDERS, MAX_REAL_ORDER } from './config';
import { callTool } from './rpc';
import { runtime } from './session';

/* ---------- Swiggy response shapes (only what we read) ---------- */
interface RawRestaurant {
  id: string; name: string; cuisines?: string[]; avgRating?: number; totalRatings?: string; costForTwo?: string;
  areaName?: string; distanceKm?: number; deliveryTimeMinutes?: number; imageUrl?: string; availabilityStatus?: string;
}
interface RawItem {
  id: string; name: string; price?: number; inStock?: number; isVeg?: boolean; rating?: string; description?: string;
  hasVariants?: boolean; hasAddons?: boolean; imageUrl?: string;
}
interface RawCategory { title?: string; items?: RawItem[]; subcategories?: { items?: RawItem[] }[] }
interface Pricing { to_pay?: number; item_total?: number }
interface RawCart { pricing?: Pricing; data?: RawCart }

const MINUTE = 60_000;

/** Swiggy rate-limits quickly, so browsing responses are reused for a few minutes. */
async function cached<T>(key: string, ttl: number, load: () => Promise<T>): Promise<T> {
  const hit = runtime.cache.get(key);
  if (hit && hit.expires > Date.now()) return hit.value as T;
  const value = await load();
  runtime.cache.set(key, { value, expires: Date.now() + ttl });
  return value;
}

/** The saved address stays on the server; the browser never sees it. */
async function addressId() {
  if (runtime.addressId) return runtime.addressId;
  const res = await callTool<{ resolution?: { defaultAddressId?: string }; addresses?: { id: string }[] }>('get_addresses', {});
  const id = res.resolution?.defaultAddressId ?? res.addresses?.[0]?.id;
  if (!id) throw new Error('No saved address on your Swiggy account');
  return (runtime.addressId = id);
}

const pricingOf = (cart?: RawCart): Pricing => cart?.pricing ?? cart?.data?.pricing ?? cart?.data?.data?.pricing ?? {};

function toRestaurant(r: RawRestaurant): Restaurant {
  return {
    id: `L${r.id}`, swiggyId: r.id, live: true,
    name: r.name.replace(/\s*\(Ad\)$/, ''), cuisine: (r.cuisines ?? []).slice(0, 3).join(', '),
    rating: r.avgRating ?? 0, ratingCount: r.totalRatings, eta: r.deliveryTimeMinutes ?? 30, km: r.distanceKm ?? 0,
    area: r.areaName, costForTwo: r.costForTwo, photo: r.imageUrl,
    open: { evening: true, night: true }, outside: false, capacity: 0.7, menu: [],
  };
}

export const searchRestaurants = (query: string) =>
  cached(`search:${query.toLowerCase()}`, 5 * MINUTE, async () => {
    const res = await callTool<{ restaurants?: RawRestaurant[] }>('search_restaurants', { addressId: await addressId(), query });
    return (res.restaurants ?? []).filter((r) => r.id && r.availabilityStatus === 'OPEN').slice(0, 12).map(toRestaurant);
  });

export const getMenu = (swiggyId: string) =>
  cached(`menu:${swiggyId}`, 10 * MINUTE, async () => {
    const res = await callTool<{ categories?: RawCategory[] }>('get_restaurant_menu', { addressId: await addressId(), restaurantId: swiggyId, pageSize: 8 });
    const seen = new Set<string>();
    const menu: MenuItem[] = [];
    for (const category of res.categories ?? []) {
      for (const i of category.items ?? (category.subcategories ?? []).flatMap((s) => s.items ?? [])) {
        if (i.inStock === 0 || i.price == null || seen.has(i.id)) continue;
        seen.add(i.id);
        menu.push({
          id: `L${swiggyId}:${i.id}`, swiggyId: i.id, name: i.name, price: i.price, veg: !!i.isVeg, sealed: false,
          photo: i.imageUrl, description: i.description, rating: Number(i.rating) || undefined,
          category: category.title ?? 'Menu', orderable: !i.hasVariants && !i.hasAddons,
        });
      }
    }
    return menu.slice(0, 60);
  });

export interface CartInput { swiggyId: string; restaurantName: string; items: { swiggyId: string; quantity: number }[] }

export async function updateCart({ swiggyId, restaurantName, items }: CartInput) {
  const res = await callTool<RawCart>('update_food_cart', {
    addressId: await addressId(), restaurantId: swiggyId, restaurantName,
    cartItems: items.map((i) => ({ menu_item_id: i.swiggyId, quantity: i.quantity })),
  });
  return { toPay: pricingOf(res).to_pay ?? null };
}

/** Checks the real cart first. Without ALLOW_REAL_ORDERS=1 nothing is ever ordered. */
export async function placeOrder() {
  const id = await addressId();
  const toPay = pricingOf(await callTool<RawCart>('get_food_cart', { addressId: id })).to_pay;
  if (!ALLOW_REAL_ORDERS) return { orderId: `DRY${Date.now().toString().slice(-6)}`, dryRun: true };
  if (toPay == null || toPay > MAX_REAL_ORDER) throw new Error(`Refusing: cart total unknown or above ₹${MAX_REAL_ORDER}`);
  const res = await callTool<{ orderId: string }>('place_food_order', { addressId: id, paymentMethod: 'Cash' });
  return { orderId: res.orderId, dryRun: false };
}

export async function trackOrder(orderId: string) {
  const res = await callTool<{ orders?: { orderStatus?: string }[] }>('track_food_order', { orderId });
  return { status: res.orders?.[0]?.orderStatus ?? 'no active orders' };
}
