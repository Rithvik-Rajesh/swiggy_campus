// Swiggy MCP adapter. Every Swiggy-side action in the app goes through SwiggyMCP.call(tool, args).
// - Not connected: answers from data.js ("mock").
// - Connected (run `node server.js`, then open /auth/login): the same calls go to the real Swiggy Food MCP
//   via the local proxy ("live"). Campus restaurants from data.js stay mock; real nearby restaurants are added.
// - If a live call fails, it falls back to mock and the console shows why.
// Real orders are dry-run unless the server is started with ALLOW_REAL_ORDERS=1.
const SwiggyMCP = (() => {
  const logs = [];
  const subs = [];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  let orderSeq = 4100;
  let live = false, realOrders = false, addressId = null;
  const rest = (id) => DATA.restaurants.find((r) => r.id === id);
  const isLive = (id) => !!(rest(id) && rest(id).live);

  /* ---------- mock ---------- */
  const mock = {
    search_restaurants({ clock, afterHours, includeOutside }) {
      let list = DATA.restaurants.filter((r) => !r.live && (includeOutside || !r.outside));
      if (afterHours || clock === 'night') list = list.filter((r) => r.open[clock]);
      return list.map((r) => ({ id: r.id, name: r.name, cuisine: r.cuisine, rating: r.rating, eta: r.eta, open: r.open[clock] }));
    },
    get_restaurant_menu({ restaurantId }) { return rest(restaurantId).menu; },
    update_food_cart({ restaurantId, items }) {
      const menu = rest(restaurantId).menu;
      const subtotal = Object.entries(items).reduce((s, [id, q]) => s + menu.find((x) => x.id === id).price * q, 0);
      return { restaurantId, subtotal, itemCount: Object.values(items).reduce((a, b) => a + b, 0) };
    },
    place_food_order({ restaurantId, total, point }) { return { orderId: `SWG${++orderSeq}`, restaurantId, total, deliverTo: point, status: 'PLACED' }; },
    track_food_order({ orderId, step }) { return { orderId, step }; },
  };

  /* ---------- live (real Swiggy Food MCP via local proxy) ---------- */
  async function raw(tool, args) {
    const r = await fetch('/call', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ tool, args }) });
    const j = await r.json();
    if (!j.ok) throw new Error(j.error || 'proxy error');
    return j.result;
  }
  async function addr() {
    if (addressId) return addressId;
    const a = await raw('get_addresses', {});
    addressId = (a.resolution && a.resolution.defaultAddressId) || (a.addresses && a.addresses[0] && a.addresses[0].id);
    if (!addressId) throw new Error('No saved address on your Swiggy account');
    return addressId;
  }
  const pricingOf = (res) => { const d = res.data || res; return (d && d.pricing) || (d && d.data && d.data.pricing) || {}; };

  const liveH = {
    async search_restaurants({ query }) {
      const res = await raw('search_restaurants', { addressId: await addr(), query: query || 'biryani' });
      DATA.restaurants = DATA.restaurants.filter((r) => !r.live);
      return (res.restaurants || []).filter((x) => x.id && x.availabilityStatus === 'OPEN').slice(0, 10).map((x) => {
        const o = { id: 'L' + x.id, realId: x.id, live: true, name: x.name, cuisine: (x.cuisines || []).join(', '), rating: x.avgRating || 4, eta: x.deliveryTimeMinutes || 30, km: x.distanceKm || 2, emoji: '🍽️', open: { evening: true, night: true }, outside: false, cap: 0.7, menu: [] };
        DATA.restaurants.push(o);
        return { id: o.id, name: o.name, cuisine: o.cuisine, rating: o.rating, eta: o.eta, open: true };
      });
    },
    async get_restaurant_menu({ restaurantId }) {
      const r = rest(restaurantId);
      const res = await raw('get_restaurant_menu', { addressId: await addr(), restaurantId: r.realId, pageSize: 8 });
      const items = [];
      (res.categories || []).forEach((c) => (c.items || (c.subcategories || []).flatMap((s) => s.items || [])).forEach((i) => items.push(i)));
      // items with variants/add-ons need extra selections; the prototype keeps to simple items
      r.menu = items.filter((i) => i.inStock !== 0 && i.price != null && !i.hasVariants && !i.hasAddons).slice(0, 30)
        .map((i, k) => ({ id: `${r.id}:${k}`, real: i.id, name: i.name, price: i.price, veg: !!i.isVeg, sealed: false }));
      return r.menu;
    },
    async update_food_cart({ restaurantId, items }) {
      const r = rest(restaurantId);
      const cartItems = Object.entries(items).map(([id, q]) => ({ menu_item_id: r.menu.find((x) => x.id === id).real, quantity: q }));
      const res = await raw('update_food_cart', { addressId: await addr(), restaurantId: r.realId, restaurantName: r.name, cartItems });
      const p = pricingOf(res);
      return { restaurantId, subtotal: p.item_total ?? 0, toPay: p.to_pay, itemCount: cartItems.length };
    },
    async place_food_order({ restaurantId, total, point }) {
      const res = await raw('place_food_order', { addressId: await addr() });
      return { orderId: res.orderId, restaurantId, total: res.totalAmount ?? total, deliverTo: point, status: res.status, dryRun: !!res.dryRun };
    },
    async track_food_order({ orderId }) { return raw('track_food_order', { orderId }); },
  };

  const summary = {
    search_restaurants: (r) => `${r.length} restaurants`,
    get_restaurant_menu: (r) => `${r.length} items`,
    update_food_cart: (r) => `subtotal ₹${r.subtotal}${r.toPay ? ' · to pay ₹' + r.toPay : ''}`,
    place_food_order: (r) => `${r.orderId} · ${r.status}${r.dryRun ? ' (dry run, nothing charged)' : ''}`,
    track_food_order: (r) => (r.orders ? (r.orders[0] ? r.orders[0].orderStatus : 'no active orders') : `step ${r.step}`),
  };

  // Use live only when connected AND the target is a real Swiggy restaurant (or a search / real order id).
  function wantsLive(tool, args) {
    if (!live) return false;
    if (tool === 'search_restaurants') return true;
    if (tool === 'track_food_order') return !/^(SWG|DRY)/.test(args.orderId || '');
    return isLive(args.restaurantId);
  }

  async function call(tool, args = {}) {
    const entry = { t: new Date().toLocaleTimeString('en-IN', { hour12: false }), tool, args, state: 'pending' };
    logs.unshift(entry);
    subs.forEach((f) => f());
    let result;
    if (wantsLive(tool, args)) {
      try { result = await liveH[tool](args); entry.mode = 'live'; }
      catch (e) { entry.err = e.message; }
    }
    if (result === undefined) {
      await sleep(180 + Math.random() * 220);
      result = mock[tool](args);
      entry.mode = 'mock';
    }
    entry.state = 'ok';
    entry.out = (summary[tool] || (() => 'ok'))(result) + (entry.err ? ` · live failed (${entry.err.slice(0, 70)}), used mock` : '');
    subs.forEach((f) => f());
    return result;
  }

  // Campus-layer logic with no Swiggy MCP equivalent yet is logged as "campus".
  function campus(name, args, out) {
    logs.unshift({ t: new Date().toLocaleTimeString('en-IN', { hour12: false }), tool: name, args, state: 'ok', mode: 'campus', out });
    subs.forEach((f) => f());
  }

  async function init() {
    try { const s = await (await fetch('/auth/status')).json(); live = !!s.connected; realOrders = !!s.realOrders; } catch { live = false; }
    return { live, realOrders };
  }

  return { call, campus, init, logs, isLive: () => live, subscribe: (f) => subs.push(f) };
})();
