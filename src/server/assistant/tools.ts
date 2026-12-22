import 'server-only';
import { betaZodTool } from '@anthropic-ai/sdk/helpers/beta/zod';
import { z } from 'zod';
import { HANDOFF_RULES } from '@/data/campus';
import { calculateBill } from '@/lib/fees';
import { rupees } from '@/lib/format';
import { getMenu, searchRestaurants } from '@/server/swiggy/food';
import type { Clock, MenuItem, Quantities, Restaurant } from '@/types';
import type { AssistantEvent, Suggestion } from '@/types/assistant';

type Emit = (event: AssistantEvent) => void;

/** The AI can browse Swiggy and suggest a cart. It has no tool that changes a cart or places an order. */
export function createTools(clock: Clock, emit: Emit) {
  const restaurants = new Map<string, Restaurant>();
  const menus = new Map<string, MenuItem[]>();
  const result: { suggestion?: Suggestion } = {};
  let nextStep = 1;

  /** Shows a Swiggy call on screen while it runs. */
  async function step<T>(tool: string, args: object, label: string, run: () => Promise<T>, summarize: (value: T) => string) {
    const id = nextStep++;
    emit({ type: 'step', id, tool, args, label });
    try {
      const value = await run();
      emit({ type: 'step-done', id, ok: true, output: summarize(value) });
      return value;
    } catch (e) {
      emit({ type: 'step-done', id, ok: false, output: (e as Error).message });
      throw e;
    }
  }

  const search = betaZodTool({
    name: 'search_restaurants',
    description: 'Search open Swiggy restaurants near the student by dish, cuisine or restaurant name.',
    inputSchema: z.object({ query: z.string().min(1).max(60).describe('A short search such as "biryani" or "north indian"') }),
    run: async ({ query }) => {
      const found = await step('search_restaurants', { query }, `Searching for ${query}`, () => searchRestaurants(query), (r) => `${r.length} restaurants`);
      found.forEach((r) => restaurants.set(r.swiggyId!, r));
      return JSON.stringify(found.map((r) => ({ restaurant_id: r.swiggyId, name: r.name, cuisine: r.cuisine, rating: r.rating, minutes: r.eta, km: r.km, cost: r.costForTwo })));
    },
  });

  const readMenu = betaZodTool({
    name: 'get_restaurant_menu',
    description: 'Read the dishes this app can order from one restaurant. Dishes that need a size or add-on choice are left out, so some menus are short.',
    inputSchema: z.object({ restaurant_id: z.string().describe('A restaurant_id returned by search_restaurants') }),
    run: async ({ restaurant_id }) => {
      const restaurant = restaurants.get(restaurant_id);
      if (!restaurant) throw new Error('Unknown restaurant_id. Search first.');
      const menu = await step('get_restaurant_menu', { restaurantId: restaurant_id }, `Reading the ${restaurant.name} menu`, () => getMenu(restaurant_id), (m) => `${m.length} items`);
      menus.set(restaurant_id, menu);
      return JSON.stringify(menu.filter((i) => i.orderable).map((i) => ({ item_id: i.swiggyId, name: i.name, price: i.price, veg: i.veg, rating: i.rating, category: i.category, about: i.description?.slice(0, 90) })));
    },
  });

  const suggest = betaZodTool({
    name: 'suggest_cart',
    description: 'Show the student a cart from one restaurant. The app checks every dish and adds up the bill. Nothing is ordered.',
    inputSchema: z.object({
      restaurant_id: z.string(),
      items: z.array(z.object({ item_id: z.string(), quantity: z.number().int().min(1).max(20) })).min(1).max(15),
      people: z.number().int().min(1).max(50),
      budget: z.number().positive().nullable().describe('Total budget in rupees for everyone, or null if the student gave none'),
    }),
    run: async ({ restaurant_id, items, people, budget }) => {
      const restaurant = restaurants.get(restaurant_id);
      const menu = menus.get(restaurant_id);
      if (!restaurant || !menu) throw new Error('Read this restaurant’s menu before suggesting a cart.');
      const quantities: Quantities = {};
      let subtotal = 0;
      for (const { item_id, quantity } of items) {
        const item = menu.find((i) => i.swiggyId === item_id && i.orderable);
        if (!item) throw new Error(`item_id ${item_id} is not an orderable dish on this menu.`);
        quantities[item.id] = (quantities[item.id] ?? 0) + quantity;
        subtotal += item.price * quantity;
      }
      const { total } = calculateBill({ point: HANDOFF_RULES[clock].points[0], subtotal, clock, pass: null, passLeft: 0 });
      if (budget && total > budget) throw new Error(`The bill is ${rupees(total)} with delivery, above the ${rupees(budget)} budget. Change the dishes or try another restaurant.`);
      result.suggestion = { restaurant: { ...restaurant, menu }, items: quantities, people, subtotal, fees: total - subtotal, total, budget };
      return `Shown to the student. Bill: ${rupees(total)} including ${rupees(total - subtotal)} fees.`;
    },
  });

  return { tools: [search, readMenu, suggest], result };
}
