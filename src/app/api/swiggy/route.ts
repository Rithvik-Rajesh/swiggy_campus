import * as food from '@/server/swiggy/food';

/** The only Swiggy actions the browser may trigger. */
const TOOLS = {
  search_restaurants: (a: { query: string }) => food.searchRestaurants(String(a.query)),
  get_restaurant_menu: (a: { swiggyId: string }) => food.getMenu(String(a.swiggyId)),
  update_food_cart: (a: food.CartInput) => food.updateCart(a),
  place_food_order: () => food.placeOrder(),
  track_food_order: (a: { orderId: string }) => food.trackOrder(String(a.orderId)),
};

export async function POST(req: Request) {
  // Requiring JSON stops other websites from submitting requests here with a plain form.
  if (!req.headers.get('content-type')?.startsWith('application/json')) return Response.json({ ok: false, error: 'JSON only' }, { status: 415 });
  try {
    const { tool, args } = await req.json();
    if (!Object.hasOwn(TOOLS, tool)) return Response.json({ ok: false, error: 'Unknown tool' }, { status: 400 });
    const run = TOOLS[tool as keyof typeof TOOLS] as (a: unknown) => Promise<unknown>;
    return Response.json({ ok: true, result: await run(args ?? {}) });
  } catch (e) {
    return Response.json({ ok: false, error: (e as Error).message }, { status: 502 });
  }
}
