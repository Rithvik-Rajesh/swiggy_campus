import type { MenuItem, Quantities, Restaurant } from '@/types';

export interface CartLine { item: MenuItem; quantity: number }

export const cartLines = (restaurant: Restaurant | undefined, items: Quantities): CartLine[] =>
  restaurant ? restaurant.menu.filter((i) => items[i.id] > 0).map((item) => ({ item, quantity: items[item.id] })) : [];
export const linesSubtotal = (lines: CartLine[]) => lines.reduce((s, l) => s + l.item.price * l.quantity, 0);
export const linesCount = (lines: CartLine[]) => lines.reduce((s, l) => s + l.quantity, 0);

/** Returns a copy with the item's quantity changed; removes it at zero. */
export function changeQuantity(items: Quantities, id: string, delta: number): Quantities {
  const next = { ...items, [id]: (items[id] ?? 0) + delta };
  if (next[id] <= 0) delete next[id];
  return next;
}
