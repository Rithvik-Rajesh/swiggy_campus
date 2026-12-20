// Swiggy Campus prototype - plain JS, one state object, re-render on change.
const R = (id) => DATA.restaurants.find((r) => r.id === id);
const ITEM = (id) => R(id.split(':')[0]).menu.find((x) => x.id === id);
const rs = (n) => '₹' + Math.round(n);

const S = {
  clock: 'evening', stack: [{ v: 'home' }], list: [],
  afterHours: false, cart: { rest: null, items: {} }, orders: [], pass: null, passLeft: 0,
  history: [{ name: 'Tiramisu Cup ×2', price: 140, orig: 140, rid: 'r3' }],
  room: { name: 'Room 302', members: ['You (Aarav)', 'Meera', 'Kabir', 'Zoya'], acting: 0, rest: null, items: {}, pay: 'split', consent: true, combo: false },
  sched: [], schForm: { meal: 'Breakfast', rest: 'r2', item: 'r2:0', slot: '7:30 AM' },
  demand: { 'r2|Breakfast|7:30 AM': 11, 'r1|Lunch|1:00 PM': 18 },
  feast: { stage: 0, myVote: null, votes: {}, bids: {}, result: null },
  board: JSON.parse(JSON.stringify(DATA.bidBoard)).map((b) => ({ ...b, end: Date.now() + b.mins * 60000, closed: false })),
  market: JSON.parse(JSON.stringify(DATA.market)), mcart: {},
  metrics: { orders: 0, gmv: 0, rooms: 0, scheduled: 0, votes: 0, bids: 0, handoffs: 0, saved: 0 },
};

/* ---------- helpers ---------- */
const view = () => S.stack[S.stack.length - 1];
const go = (v, p = {}) => { S.stack.push({ v, ...p }); render(); };
const back = () => { if (S.stack.length > 1) S.stack.pop(); render(); };
const tab = (v) => { S.stack = [{ v }]; render(); };
let toastT;
const toast = (msg) => { const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('show'), 2200); };
const rules = () => DATA.campus.rules[S.clock];
const cartCount = () => Object.values(S.cart.items).reduce((a, b) => a + b, 0);
const cartSub = () => Object.entries(S.cart.items).reduce((s, [id, q]) => s + ITEM(id).price * q, 0);
const header = (title, sub, canBack = true) => `<div class="top">${canBack ? '<button class="back" data-act="back">←</button>' : ''}<div><h2>${title}</h2>${sub ? `<small>${sub}</small>` : ''}</div></div>`;
const dot = (veg) => `<span class="dot ${veg ? '' : 'nv'}"></span>`;

async function refreshList() {
  S.list = await SwiggyMCP.call('search_restaurants', { clock: S.clock, afterHours: S.afterHours, includeOutside: false });
  render();
}

function fees(point, sub) {
  const rep = /rep/.test(point);
  let delivery = 30, hand = rep ? 15 : 0, passNote = '';
  if (S.pass && S.passLeft > 0) {
    if (rep) { hand = 0; passNote = `${S.pass.name}: rep hand-off free`; }
    if (S.clock === 'night' && S.pass.id === 'owl') { delivery = 15; passNote = `${S.pass.name}: ₹15 off delivery, hand-off free`; }
  }
  return { delivery, hand, total: sub + delivery + hand, passNote, saved: (30 - delivery) + (rep ? 15 - hand : 0) };
}

/* ---------- views ---------- */
const V = {};

V.home = () => {
  const open = S.clock === 'evening';
  const today = 'Sat';
  const tonight = DATA.rota.find((r) => r[0] === today);
  return `
  <div class="pad">
    <div class="hero">
      <small>Delivering to</small>
      <h2>${DATA.campus.hostel} ▾</h2>
      <small>${DATA.campus.name}</small>
      <div class="rule"><b>${open ? '🟢' : '🌙'} ${rules().label}</b><br>${rules().detail}</div>
    </div>
    <div class="tiles">
      <div class="tile" data-act="afterhours"><span>🌙</span>After Hours</div>
      <div class="tile" data-act="tab" data-v="room"><span>👥</span>Food Room</div>
      <div class="tile" data-act="tab" data-v="sched"><span>🗓️</span>Schedule</div>
      <div class="tile" data-act="tab" data-v="feast"><span>🎉</span>Feast</div>
    </div>
    <h3 class="sec">Tonight's late-night rota</h3>
    <div class="rota">${DATA.rota.map((r) => `<div class="${r[0] === today ? 'today' : ''}"><b>${r[0]}</b><br>${r[1]}<br><span class="muted">${r[2]}</span></div>`).join('')}</div>
    <div class="muted" style="margin-top:6px">Saturday: <b>${tonight[1]}</b> serves a full meal after the mess closes.</div>
    <h3 class="sec">${S.afterHours || S.clock === 'night' ? '🌙 Open now · After Hours' : 'Restaurants serving your campus'}</h3>
    ${S.afterHours ? '<div class="chips"><span class="chip on" data-act="afterhours">After Hours only ✕</span></div>' : ''}
    ${S.list.length ? S.list.map((r) => `<div class="rest" data-act="open" data-id="${r.id}"><div class="em">${R(r.id).emoji}</div><div><b>${r.name}</b><br><span class="rt">★ ${r.rating}</span> · ${r.eta} min<br><span class="muted">${r.cuisine}${R(r.id).night && (S.clock === 'night' || S.afterHours) ? ' · ' + R(r.id).night : ''}</span></div></div>`).join('') : '<p class="muted">Loading from Swiggy MCP…</p>'}
    ${S.clock === 'night' && !S.list.length ? '' : ''}
  </div>`;
};

V.menu = () => {
  const r = R(view().id);
  const same = S.cart.rest === r.id;
  const n = same ? cartCount() : 0;
  return `${header(r.name, `${r.cuisine} · ★ ${r.rating} · ${r.eta} min`)}
  <div class="pad"><div class="card">${r.menu.map((it) => {
    const q = same ? S.cart.items[it.id] || 0 : 0;
    return `<div class="item"><div>${dot(it.veg)}<b>${it.name}</b><br><span class="muted">${rs(it.price)}${it.sealed ? ' · sealed/packaged' : ''}</span></div>
      ${q ? `<div class="qty"><button data-act="dec" data-id="${it.id}">−</button><span>${q}</span><button data-act="inc" data-id="${it.id}">+</button></div>` : `<button class="addbtn" data-act="inc" data-id="${it.id}">ADD</button>`}</div>`;
  }).join('')}</div></div>
  ${n ? `<div class="cartbar" data-act="go" data-v="checkout"><span>${n} item${n > 1 ? 's' : ''} | ${rs(cartSub())}</span><span>View cart ›</span></div>` : ''}`;
};

V.checkout = () => {
  const r = R(S.cart.rest);
  const pts = rules().points;
  const point = view().point || pts[0];
  const sub = cartSub();
  const f = fees(point, sub);
  return `${header('Checkout', r.name)}
  <div class="pad">
    <div class="card"><b>Campus hand-off</b><div class="muted">${rules().detail}</div>
      <div class="chips">${pts.map((p) => `<span class="chip ${p === point ? 'on' : ''}" data-act="point" data-p="${p}">${p}</span>`).join('')}</div>
      ${S.clock === 'night' ? '<span class="pill orange">Hostel drop unavailable after 11:30 PM</span>' : '<span class="pill green">Within permitted hours</span>'}</div>
    <div class="card">${Object.entries(S.cart.items).map(([id, q]) => `<div class="row"><span>${dot(ITEM(id).veg)}${ITEM(id).name} × ${q}</span><b>${rs(ITEM(id).price * q)}</b></div>`).join('')}</div>
    ${billCard(sub, f)}
    <button class="btn" data-act="place" data-via="solo" data-point="${point}">Pay ${rs(f.total)} · Place order</button>
  </div>`;
};
const billCard = (sub, f) => `<div class="card bill"><div><span>Item total</span><span>${rs(sub)}</span></div><div><span>Delivery fee</span><span>${rs(f.delivery)}</span></div><div><span>Campus rep hand-off</span><span>${f.hand ? rs(f.hand) : 'FREE'}</span></div>${f.passNote ? `<div style="color:var(--green)"><span>🎟️ ${f.passNote}</span><span></span></div>` : ''}<div class="tot"><span>To pay</span><span>${rs(f.total)}</span></div></div>`;

const STEPS = ['Order placed', 'Restaurant is preparing', 'Picked up by Swiggy partner', 'Reached campus gate', 'Rep scanned & took custody', 'Ready at hand-off point', 'Received'];
V.track = () => {
  const o = S.orders.find((x) => x.id === view().id);
  const lbl = (i) => (i === 5 ? `Ready at ${o.point.replace(/ \(.*\)/, '')}` : STEPS[i]);
  return `${header('Order ' + o.id, o.restName)}
  <div class="pad">
    <div class="card"><div class="row"><b>${o.step === 6 ? 'Delivered ✓' : 'Tracking'}</b><span class="pill ${o.step === 6 ? 'green' : 'orange'}">${o.via === 'room' ? 'Food Room' : o.via === 'feast' ? 'Campus Feast' : o.via === 'sched' ? 'Scheduled' : 'Campus Connect'}</span></div>
      <ul class="steps">${STEPS.map((_, i) => `<li class="${i < o.step ? 'done' : i === o.step ? 'cur' : ''}">${lbl(i)}</li>`).join('')}</ul></div>
    ${o.step === 3 ? `<div class="rep"><b>👤 Rep view (Priya · verified)</b><div class="muted">Swiggy partner has reached the gate with sealed order ${o.id}.</div><div class="qr"></div><button class="btn sm" data-act="repscan" data-id="${o.id}">Scan & confirm custody</button></div>` : ''}
    ${o.step === 5 ? `<button class="btn" data-act="received" data-id="${o.id}">I've received my order</button>` : ''}
    ${o.step === 6 ? `<div class="card"><b>Sealed items now eligible for the Bid Board</b><div class="muted">Bought extra? List it for other students on campus.</div><button class="btn ghost sm" data-act="tab" data-v="more">Open Bid Board</button></div>` : ''}
  </div>`;
};

/* Food Room */
V.room = () => {
  const rm = S.room;
  const r = rm.rest && R(rm.rest);
  const lines = Object.entries(rm.items).filter(([, q]) => q > 0).map(([k, q]) => { const [mi, id] = k.split('|'); return { mi: +mi, id, q }; });
  const sub = lines.reduce((s, l) => s + ITEM(l.id).price * l.q, 0);
  const cnt = lines.reduce((s, l) => s + l.q, 0);
  const disc = rm.combo ? Math.round(sub * 0.12) : 0;
  const f = fees(rules().points[0], sub - disc);
  const perHead = rm.members.map((_, i) => lines.filter((l) => l.mi === i).reduce((s, l) => s + ITEM(l.id).price * l.q, 0));
  return `${header('Food Room', rm.name + ' · ' + rm.members.length + ' members', false)}
  <div class="pad">
    <div class="card"><b>Members</b> <span class="muted">(tap to add items as that person in this demo)</span>
      <div class="chips">${rm.members.map((m, i) => `<span class="chip ${i === rm.acting ? 'on' : ''}" data-act="acting" data-i="${i}">${m}</span>`).join('')}</div></div>
    <div class="card"><b>1 restaurant per session</b>
      <div class="chips">${DATA.restaurants.filter((x) => !x.outside && x.open[S.clock]).map((x) => `<span class="chip ${x.id === rm.rest ? 'on' : ''}" data-act="roomrest" data-id="${x.id}">${x.emoji} ${x.name}</span>`).join('')}</div></div>
    ${r ? `<div class="card"><b>${r.name} menu</b> · adding as <b>${rm.members[rm.acting]}</b>${r.menu.map((it) => { const q = rm.items[rm.acting + '|' + it.id] || 0; return `<div class="item"><div>${dot(it.veg)}${it.name}<br><span class="muted">${rs(it.price)}</span></div>${q ? `<div class="qty"><button data-act="rdec" data-id="${it.id}">−</button><span>${q}</span><button data-act="rinc" data-id="${it.id}">+</button></div>` : `<button class="addbtn" data-act="rinc" data-id="${it.id}">ADD</button>`}</div>`; }).join('')}</div>
    <div class="card"><b>Shared cart</b>${cnt ? rm.members.map((m, i) => perHead[i] ? `<div class="row" style="margin-top:6px"><span>${m}<br><span class="muted">${lines.filter((l) => l.mi === i).map((l) => ITEM(l.id).name + '×' + l.q).join(', ')}</span></span><b>${rs(perHead[i])}</b></div>` : '').join('') : '<div class="muted">Nobody has added anything yet.</div>'}</div>` : ''}
    ${cnt >= 4 ? `<div class="card" style="background:#fff7ef"><b>💡 Group combo for ${rm.name}</b><div class="muted">Based on aggregate room picks (consent: ${rm.consent ? 'on' : 'off'}). ${r.name} offers 12% off 4+ items.</div>${rm.combo ? '<span class="pill green">Applied</span>' : `<button class="btn sm" data-act="combo">Apply combo</button>`}<div class="chips"><span class="chip" data-act="consent">${rm.consent ? '✓ Preference insights allowed' : 'Preference insights off'}</span></div></div>` : ''}
    ${cnt ? `<div class="card"><b>Payment</b><div class="chips"><span class="chip ${rm.pay === 'split' ? 'on' : ''}" data-act="pay" data-v="split">Everyone pays their share</span><span class="chip ${rm.pay === 'one' ? 'on' : ''}" data-act="pay" data-v="one">One payer settles</span></div>
      ${rm.pay === 'split' ? `<div class="muted">Fees ${rs(f.delivery + f.hand)} split equally: ${rs((f.delivery + f.hand) / rm.members.length)} each. Payment requests sent in-app.</div>` : ''}</div>
    ${billCard(sub - disc, f)}<button class="btn" data-act="place" data-via="room" data-point="${rules().points[0]}">Confirm Room order · ${rs(f.total)}</button>` : ''}
  </div>`;
};

/* Meal Scheduler */
V.sched = () => {
  const f = S.schForm;
  const rests = DATA.restaurants.filter((x) => !x.outside);
  const r = R(f.rest);
  const info = DATA.meals[f.meal];
  const key = `${f.rest}|${f.meal}|${f.slot}`;
  const sel = (name, opts, cur) => `<select data-chg="schf" data-f="${name}">${opts.map(([v, l]) => `<option value="${v}" ${v === cur ? 'selected' : ''}>${l}</option>`).join('')}</select>`;
  return `${header('Meal Scheduler', "Plan tomorrow's meals", false)}
  <div class="pad">
    <div class="card"><div class="chips">${Object.keys(DATA.meals).map((m) => `<span class="chip ${m === f.meal ? 'on' : ''}" data-act="meal" data-v="${m}">${m}</span>`).join('')}</div>
      <div class="muted">Order cut-off: <b>${info.cutoff}</b></div><br>
      <div class="row"><span>Restaurant</span>${sel('rest', rests.map((x) => [x.id, x.name]), f.rest)}</div><br>
      <div class="row"><span>Meal</span>${sel('item', r.menu.map((x) => [x.id, `${x.name} · ${rs(x.price)}`]), f.item)}</div><br>
      <div class="row"><span>Slot</span>${sel('slot', info.slots.map((s) => [s, s]), f.slot)}</div><br>
      <div class="muted">Hand-off: ${rules().points[0]} · already booked for this slot: <b>${S.demand[key] || 0}</b> students</div><br>
      <button class="btn" data-act="addsched">Schedule · ${rs(ITEM(f.item).price)}</button></div>
    <h3 class="sec">Your scheduled meals</h3>
    ${S.sched.length ? S.sched.map((s, i) => `<div class="card row"><div><b>${s.meal} · ${s.slot}</b><br>${s.name} <span class="muted">· ${s.restName}</span></div><button class="chip" data-act="cancelsched" data-i="${i}">Cancel</button></div>`).join('') : '<p class="muted">Nothing scheduled yet.</p>'}
    <h3 class="sec">🏪 Restaurant view (demand consolidation)</h3>
    <div class="card">${Object.entries(S.demand).map(([k, n]) => { const [rid, meal, slot] = k.split('|'); return `<div class="row"><span>${R(rid).name} · ${meal} ${slot}</span><b>${n} portions</b></div>`; }).join('')}<div class="muted" style="margin-top:6px">Vendors see expected quantities before cut-off, so they can plan prep and batch deliveries.</div></div>
  </div>`;
};

/* Campus Feast */
function feastCalc() {
  const F = DATA.feast, W = F.weights;
  const shops = F.shops.map((s) => ({ ...s, votes: s.votes + (S.feast.myVote === s.rid ? 1 : 0), r: R(s.rid) }));
  const short = [...shops].sort((a, b) => b.votes - a.votes).slice(0, 5);
  const maxV = Math.max(...short.map((s) => s.votes));
  short.forEach((s) => { s.score = W.votes * (s.votes / maxV) + W.discount * (s.bid / F.maxDiscount) + W.rating * ((s.r.rating - 3) / 2) + W.capacity * s.r.cap; });
  return { shops, short, ranked: [...short].sort((a, b) => b.score - a.score) };
}
V.feast = () => {
  const F = DATA.feast, st = S.feast, c = feastCalc();
  const stages = ['Create', 'Vote', 'Bid', 'Result'];
  let body = '';
  if (st.stage === 0) body = `<div class="card"><b>🎉 ${F.name}</b><div class="muted">${F.date} · ${F.headcount} people · ${F.budget}<br>Hand-off: ${F.point}</div>
    <div class="chips"><span class="pill green">Campus permits feasts ✓</span><span class="pill orange">Delivery radius widened 3 km → 10 km</span></div>
    <div class="muted">Outlets outside the usual zone can now take part, subject to travel-time and freshness limits.</div><br><button class="btn" data-act="fstage" data-v="1">Create Feast & open voting</button></div>`;
  if (st.stage === 1) body = `<div class="card"><b>Vote for your favourite shop</b><div class="muted">Verified students only · 1 vote each</div>${[...c.shops].sort((a, b) => b.votes - a.votes).map((s) => `<div style="margin-top:10px"><div class="row"><span>${s.r.emoji} <b>${s.r.name}</b> ${s.r.outside ? '<span class="pill orange">outside usual radius</span>' : ''}</span><b>${s.votes}</b></div><div class="bar"><i style="width:${(s.votes / 70) * 100}%"></i></div>${st.myVote ? (st.myVote === s.rid ? '<span class="pill green">Your vote</span>' : '') : `<button class="btn ghost sm" style="margin-top:6px" data-act="vote" data-id="${s.rid}">Vote</button>`}</div>`).join('')}
    <br><button class="btn" data-act="fstage" data-v="2" ${st.myVote ? '' : 'disabled'}>Close voting → notify top 5 shops</button></div>`;
  if (st.stage === 2) body = `<div class="card"><b>Shops are notified: ${F.slots} feast slots</b><div class="muted">Each shop bids a % discount (cap ${F.maxDiscount}%). Shops fund the discount.</div>
    ${c.short.map((s) => `<div class="row" style="margin-top:10px"><span>${s.r.emoji} ${s.r.name}<br><span class="muted">${s.votes} votes · ★ ${s.r.rating}</span></span>${st.bids[s.rid] ? `<span class="pill orange">${s.bid}% off</span>` : '<span class="muted">waiting…</span>'}</div>`).join('')}
    <br><button class="btn" data-act="runbids">${Object.keys(st.bids).length ? 'Close bidding → pick winners' : 'Run bidding round (simulated)'}</button></div>`;
  if (st.stage === 3) { const W = F.weights; body = `<div class="card"><b>Winners</b><div class="muted">Score = ${W.votes * 100}% votes + ${W.discount * 100}% discount + ${W.rating * 100}% rating + ${W.capacity * 100}% capacity/hygiene. Deepest discount doesn't auto-win.</div></div>
    ${c.ranked.map((s, i) => `<div class="card ${i < F.slots ? 'win' : 'lose'}"><div class="row"><span>${s.r.emoji} <b>${s.r.name}</b></span><span class="pill ${i < F.slots ? 'green' : 'red'}">${i < F.slots ? 'Selected' : 'Not selected'}</span></div><div class="muted">${s.votes} votes · ${s.bid}% off · ★ ${s.r.rating} · score ${s.score.toFixed(2)}${s.bid === Math.max(...c.short.map((x) => x.bid)) ? ' · <b>deepest discount</b>' : ''}</div></div>`).join('')}
    <button class="btn" data-act="feastorder">Pre-order ${F.headcount} meals from winners</button>`; }
  return `${header('Campus Feast', 'Vote · Bid · Feast', false)}<div class="pad"><div class="stepper">${stages.map((s, i) => `<div class="${i === st.stage ? 'on' : i < st.stage ? 'done' : ''}">${s}</div>`).join('')}</div>${body}</div>`;
};

/* More: Bid Board, Pass, Marketplace, Metrics */
V.more = () => `${header('More', 'Ecosystem modules', false)}<div class="pad">
  ${[['bid', '🔨', 'Campus Bid Board', 'Bid for sealed items from fellow students'], ['pass', '🎟️', 'Campus Pass', S.pass ? `Active: ${S.pass.name}` : 'Save on hand-offs & delivery'], ['market', '🛒', 'Hostel Marketplace', 'Snacks & essentials at your block'], ['metrics', '📊', 'Pilot metrics', 'Live counters from this demo session']].map((x) => `<div class="rest" data-act="go" data-v="${x[0]}"><div class="em">${x[1]}</div><div><b>${x[2]}</b><br><span class="muted">${x[3]}</span></div></div>`).join('')}</div>`;

V.bid = () => {
  const night = S.clock === 'night';
  const my = S.board.filter((b) => b.mine).length;
  return `${header('Campus Bid Board', night ? '🌙 Night view · most shops closed' : 'Open items on campus')}
  <div class="pad">
    ${night ? '<div class="card" style="background:#fff7ef"><b>Night view</b><div class="muted">Open items surface first when shops are closed. Hand-off only at Gate 2 till 1:00 AM.</div></div>' : ''}
    ${S.board.map((b) => { const top = b.bids.length ? Math.max(...b.bids.map((x) => x.amt)) : 0; const cur = top || b.start; return `<div class="card"><div class="row"><span style="font-size:30px">${b.emoji}</span><div style="flex:1;margin-left:10px"><b>${b.title}</b><br><span class="muted">${b.seller} · MRP ${rs(b.orig)} · bid cap ${rs(b.orig)}</span></div></div>
      <div class="row" style="margin-top:8px"><span>${top ? 'Top bid' : 'Starting'} <b style="font-size:18px">${rs(cur)}</b> <span class="muted">(${b.bids.length} bids)</span></span>${b.closed ? `<span class="pill green">${b.winner ? 'Won by ' + b.winner : 'No bids'}</span>` : `<span class="pill orange" data-end="${b.end}">--:--</span>`}</div>
      ${b.closed ? '' : b.mine ? `<div class="muted" style="margin-top:6px">Your listing</div><button class="btn ghost sm" data-act="closebid" data-id="${b.id}">Close window now (demo)</button>` : `<div class="row" style="margin-top:8px"><button class="btn sm" data-act="bid" data-id="${b.id}" data-amt="${Math.min(cur + 5, b.orig)}" ${cur >= b.orig ? 'disabled' : ''}>Bid ${rs(Math.min(cur + 5, b.orig))}</button><button class="btn ghost sm" data-act="closebid" data-id="${b.id}">Close window (demo)</button></div>`}</div>`; }).join('')}
    <h3 class="sec">List an item you bought</h3>
    ${S.history.length ? S.history.map((h, i) => `<div class="card row"><div><b>${h.name}</b><br><span class="muted">Sealed · from your orders · ${my}/2 listings used</span></div><button class="btn sm" data-act="listitem" data-i="${i}" ${my >= 2 ? 'disabled' : ''}>List at ${rs(h.orig * 0.5)}</button></div>`).join('') : '<p class="muted">Eligible sealed items from delivered orders appear here.</p>'}
    <div class="muted">Safeguards: sealed, in-date items only · bids capped at original price · max 2 listings per student · verified students only.</div>
  </div>`;
};

V.pass = () => `${header('Campus Pass', 'Transparent benefits, no unlimited promises')}<div class="pad">
  ${S.pass ? `<div class="card" style="border:2px solid var(--green)"><b>🎟️ ${S.pass.name} active</b><div class="muted">${S.passLeft} free hand-offs left this month</div></div>` : ''}
  ${DATA.passes.map((p) => `<div class="card"><div class="row"><b style="font-size:17px">${p.name}</b><b>${rs(p.price)}/mo</b></div>${p.perks.map((x) => `<div class="muted">✓ ${x}</div>`).join('')}<br><button class="btn ${S.pass && S.pass.id === p.id ? 'ghost' : ''}" data-act="buypass" data-id="${p.id}">${S.pass && S.pass.id === p.id ? 'Active' : 'Get ' + p.name}</button></div>`).join('')}
  <div class="muted">Break-even for Night Owl: about 7 rep hand-offs (₹15 each) + 3 night deliveries.</div></div>`;

V.market = () => {
  const n = Object.values(S.mcart).reduce((a, b) => a + b, 0);
  const tot = Object.entries(S.mcart).reduce((s, [id, q]) => s + S.market.find((x) => x.id === id).price * q, 0);
  return `${header('Hostel Marketplace', DATA.campus.hostel + ' · pickup from Block C locker')}<div class="pad">
    <div class="tiles" style="grid-template-columns:repeat(2,1fr)">${S.market.map((it) => `<div class="tile" style="padding:14px 8px"><span style="font-size:34px">${it.emoji}</span><b>${it.name}</b><br>${rs(it.price)}<br>${it.stock <= 3 ? `<span class="pill red">Only ${it.stock} left · restock alert sent</span>` : `<span class="muted">${it.stock} in stock</span>`}<br><button class="addbtn" style="margin-top:6px" data-act="madd" data-id="${it.id}" ${it.stock - (S.mcart[it.id] || 0) <= 0 ? 'disabled' : ''}>ADD${S.mcart[it.id] ? ' (' + S.mcart[it.id] + ')' : ''}</button></div>`).join('')}</div>
    ${n ? `<br><button class="btn" data-act="morder">Order ${n} item${n > 1 ? 's' : ''} · ${rs(tot)}</button>` : ''}</div>`;
};

V.metrics = () => {
  const m = S.metrics;
  const box = (l, v) => `<div class="tile" style="padding:16px 6px"><span style="font-size:26px;color:var(--orange);font-weight:800">${v}</span>${l}</div>`;
  return `${header('Pilot metrics', 'What the business case would track')}<div class="pad"><div class="tiles" style="grid-template-columns:repeat(2,1fr)">${box('Orders placed', m.orders)}${box('GMV', rs(m.gmv))}${box('Campus hand-offs', m.handoffs)}${box('Food Rooms confirmed', m.rooms)}${box('Meals scheduled', m.scheduled)}${box('Feast votes', m.votes)}${box('Bids placed', m.bids)}${box('Student savings', rs(m.saved))}</div></div>`;
};

/* ---------- render ---------- */
function render() {
  const v = view();
  document.getElementById('screen').innerHTML = V[v.v]();
  const root = S.stack[0].v;
  const items = [['home', '🏠', 'Home'], ['room', '👥', 'Rooms'], ['feast', '🎉', 'Feast'], ['sched', '🗓️', 'Schedule'], ['more', '⋯', 'More']];
  document.getElementById('nav').innerHTML = items.map((i) => `<button class="${root === i[0] ? 'on' : ''}" data-act="tab" data-v="${i[0]}"><span>${i[1]}</span>${i[2]}</button>`).join('');
  ['evening', 'night'].forEach((c) => document.getElementById('clk-' + c).classList.toggle('on', S.clock === c));
  tickTimers();
}
function tickTimers() {
  document.querySelectorAll('[data-end]').forEach((el) => {
    const s = Math.max(0, Math.round((el.dataset.end - Date.now()) / 1000));
    el.textContent = `⏱ ${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} left`;
  });
}
setInterval(tickTimers, 1000);

SwiggyMCP.subscribe(() => {
  document.getElementById('log').innerHTML = SwiggyMCP.logs.slice(0, 40).map((l) => `<div class="log"><span class="tag ${l.mode || 'mock'}">${l.mode || 'mock'}</span> ${l.t}<br><b>${l.tool}</b> <span class="args">${JSON.stringify(l.args).slice(0, 110)}</span><br>${l.state === 'pending' ? '… waiting' : `<span class="out">← ${l.out}</span>`}</div>`).join('');
});

/* ---------- order pipeline ---------- */
async function placeOrder({ rid, items, via, point, total, sub, name }) {
  const res = await SwiggyMCP.call('place_food_order', { restaurantId: rid, total, point });
  const o = { id: res.orderId, rid, restName: R(rid).name, items, via, point, total, step: 0 };
  S.orders.unshift(o);
  S.metrics.orders++; S.metrics.gmv += total;
  if (/rep/.test(point)) S.metrics.handoffs++;
  const f = fees(point, sub);
  S.metrics.saved += f.saved;
  if (S.pass && /rep/.test(point) && S.passLeft > 0) S.passLeft--;
  Object.keys(items).forEach((id) => { const it = ITEM(id.includes('|') ? id.split('|')[1] : id); if (it.sealed) S.history.push({ name: it.name, orig: it.price, rid }); });
  S.stack = [{ v: 'home' }, { v: 'track', id: o.id }];
  render();
  advance(o);
}
function advance(o) {
  const tick = async () => {
    if (o.step === 3 || o.step >= 5) return; // waits for rep scan / student confirm
    o.step++;
    await SwiggyMCP.call('track_food_order', { orderId: o.id, step: o.step });
    if (view().v === 'track' && view().id === o.id) render();
    if (o.step === 3) toast('Order reached Gate 2. Rep must scan it.');
    if (o.step === 5) toast('Your order is ready for collection');
    setTimeout(tick, 2200);
  };
  setTimeout(tick, 1800);
}

/* ---------- actions ---------- */
const A = {
  back, tab: (d) => tab(d.v), go: (d) => go(d.v),
  clock: (d) => { S.clock = d.v; S.afterHours = false; SwiggyMCP.campus('campus.get_rules', { campus: 'greenfield', clock: d.v }, DATA.campus.rules[d.v].label); refreshList(); },
  afterhours: () => { S.afterHours = !S.afterHours; if (view().v !== 'home') tab('home'); refreshList(); },
  open: async (d) => { await SwiggyMCP.call('get_restaurant_menu', { restaurantId: d.id }); go('menu', { id: d.id }); },
  inc: async (d) => { const rid = d.id.split(':')[0]; if (S.cart.rest !== rid) { if (S.cart.rest) toast('Cart replaced with new restaurant'); S.cart = { rest: rid, items: {} }; } S.cart.items[d.id] = (S.cart.items[d.id] || 0) + 1; render(); await SwiggyMCP.call('update_food_cart', { restaurantId: rid, items: S.cart.items }); },
  dec: (d) => { const q = (S.cart.items[d.id] || 0) - 1; if (q <= 0) delete S.cart.items[d.id]; else S.cart.items[d.id] = q; if (!cartCount()) S.cart = { rest: null, items: {} }; render(); },
  point: (d) => { S.stack[S.stack.length - 1].point = d.p; render(); },
  place: async (d) => {
    if (d.via === 'solo') { const sub = cartSub(); const f = fees(d.point, sub); const items = { ...S.cart.items }; const rid = S.cart.rest; S.cart = { rest: null, items: {} }; await placeOrder({ rid, items, via: 'solo', point: d.point, total: f.total, sub }); }
    if (d.via === 'room') {
      const rm = S.room; const items = {}; let sub = 0;
      Object.entries(rm.items).forEach(([k, q]) => { if (q > 0) { items[k] = q; sub += ITEM(k.split('|')[1]).price * q; } });
      const disc = rm.combo ? Math.round(sub * 0.12) : 0; const f = fees(d.point, sub - disc);
      SwiggyMCP.campus('campus.food_room.consolidate', { room: rm.name, members: rm.members.length, split: rm.pay }, `${Object.keys(items).length} lines → 1 cart`);
      S.metrics.rooms++; rm.items = {}; rm.combo = false;
      await placeOrder({ rid: rm.rest, items, via: 'room', point: d.point, total: f.total, sub: sub - disc });
    }
  },
  repscan: async (d) => { const o = S.orders.find((x) => x.id === d.id); o.step = 4; SwiggyMCP.campus('campus.rep.confirm_custody', { orderId: o.id, rep: 'Priya' }, 'custody logged'); await SwiggyMCP.call('track_food_order', { orderId: o.id, step: 4 }); render(); setTimeout(() => { o.step = 5; SwiggyMCP.call('track_food_order', { orderId: o.id, step: 5 }); if (view().id === o.id) render(); toast('Your order is ready for collection'); }, 2000); },
  received: async (d) => { const o = S.orders.find((x) => x.id === d.id); o.step = 6; await SwiggyMCP.call('track_food_order', { orderId: o.id, step: 6 }); render(); toast('Delivery confirmed. Enjoy!'); },

  acting: (d) => { S.room.acting = +d.i; render(); },
  roomrest: (d) => { if (S.room.rest !== d.id) { S.room.rest = d.id; S.room.items = {}; S.room.combo = false; SwiggyMCP.call('get_restaurant_menu', { restaurantId: d.id }); } render(); },
  rinc: (d) => { const k = S.room.acting + '|' + d.id; S.room.items[k] = (S.room.items[k] || 0) + 1; render(); },
  rdec: (d) => { const k = S.room.acting + '|' + d.id; S.room.items[k] = Math.max(0, (S.room.items[k] || 0) - 1); render(); },
  combo: () => { S.room.combo = true; SwiggyMCP.campus('campus.offers.group_combo', { room: S.room.name, consent: S.room.consent }, '12% off applied'); render(); },
  consent: () => { S.room.consent = !S.room.consent; render(); },
  pay: (d) => { S.room.pay = d.v; render(); },

  meal: (d) => { const m = DATA.meals[d.v]; S.schForm.meal = d.v; S.schForm.slot = m.slots[0]; render(); },
  addsched: () => {
    const f = S.schForm; const it = ITEM(f.item);
    S.sched.push({ meal: f.meal, slot: f.slot, name: it.name, restName: R(f.rest).name, key: `${f.rest}|${f.meal}|${f.slot}` });
    S.demand[`${f.rest}|${f.meal}|${f.slot}`] = (S.demand[`${f.rest}|${f.meal}|${f.slot}`] || 0) + 1;
    S.metrics.scheduled++;
    SwiggyMCP.campus('campus.schedule_meal', { restaurant: f.rest, meal: f.meal, slot: f.slot }, 'demand +1 for vendor');
    toast(`${f.meal} scheduled for ${f.slot}`); render();
  },
  cancelsched: (d) => { const s = S.sched.splice(+d.i, 1)[0]; S.demand[s.key]--; S.metrics.scheduled--; render(); },

  fstage: (d) => { S.feast.stage = +d.v; SwiggyMCP.campus('campus.feast.stage', { stage: d.v }, ['', 'voting open', 'shops notified', 'results'][+d.v]); render(); },
  vote: (d) => { S.feast.myVote = d.id; S.metrics.votes++; SwiggyMCP.campus('campus.feast.vote', { shop: d.id, student: 'verified' }, '1 vote recorded'); render(); },
  runbids: () => { const c = feastCalc(); if (Object.keys(S.feast.bids).length) { S.feast.stage = 3; } else { c.short.forEach((s) => { S.feast.bids[s.rid] = s.bid; }); SwiggyMCP.campus('campus.feast.bids', S.feast.bids, '5 bids received'); } render(); },
  feastorder: async () => {
    const c = feastCalc(); const win = c.ranked.slice(0, DATA.feast.slots)[0];
    const items = {}; const it = win.r.menu[0]; items[it.id] = DATA.feast.headcount;
    const sub = it.price * DATA.feast.headcount * (1 - win.bid / 100);
    await SwiggyMCP.call('update_food_cart', { restaurantId: win.rid, items });
    S.metrics.saved += it.price * DATA.feast.headcount * (win.bid / 100);
    await placeOrder({ rid: win.rid, items, via: 'feast', point: DATA.feast.point + ' (campus rep)', total: sub, sub });
  },

  bid: (d) => { const b = S.board.find((x) => x.id === d.id); b.bids.push({ who: 'You · Block C', amt: +d.amt }); S.metrics.bids++; SwiggyMCP.campus('campus.bidboard.bid', { item: b.id, amt: +d.amt }, 'highest bid'); toast(`You're the top bidder at ${rs(+d.amt)}`); render(); },
  closebid: (d) => { const b = S.board.find((x) => x.id === d.id); b.closed = true; const top = b.bids.sort((x, y) => y.amt - x.amt)[0]; b.winner = top ? top.who : null; SwiggyMCP.campus('campus.bidboard.close', { item: b.id }, top ? `winner ${top.who} @ ${rs(top.amt)}` : 'no bids'); toast(top ? `Sold to ${top.who} for ${rs(top.amt)}` : 'Window closed, no bids'); render(); },
  listitem: (d) => { const h = S.history.splice(+d.i, 1)[0]; S.board.unshift({ id: 'm' + Date.now(), title: h.name + ' (sealed)', emoji: '🍰', orig: h.orig, start: Math.round(h.orig * 0.5), seller: 'You · Block C', mins: 10, bids: [], end: Date.now() + 600000, closed: false, mine: true }); toast('Listed for 10 minutes'); render(); },
  buypass: (d) => { S.pass = DATA.passes.find((p) => p.id === d.id); S.passLeft = d.id === 'owl' ? 8 : 20; SwiggyMCP.campus('campus.pass.purchase', { plan: d.id }, 'active'); toast(`${S.pass.name} activated`); render(); },
  madd: (d) => { S.mcart[d.id] = (S.mcart[d.id] || 0) + 1; render(); },
  morder: async () => {
    const tot = Object.entries(S.mcart).reduce((s, [id, q]) => s + S.market.find((x) => x.id === id).price * q, 0);
    SwiggyMCP.campus('campus.marketplace.order', { block: 'C', items: S.mcart }, `${rs(tot)} · locker pickup`);
    Object.entries(S.mcart).forEach(([id, q]) => { S.market.find((x) => x.id === id).stock -= q; });
    S.mcart = {}; S.metrics.orders++; S.metrics.gmv += tot; toast(`Order placed · pick up from Block C locker (${rs(tot)})`); render();
  },
};

document.addEventListener('click', (e) => { const t = e.target.closest('[data-act]'); if (t && A[t.dataset.act]) A[t.dataset.act](t.dataset); });
document.addEventListener('change', (e) => {
  const t = e.target.closest('[data-chg]'); if (!t) return;
  const f = S.schForm; f[t.dataset.f] = t.value;
  if (t.dataset.f === 'rest') f.item = R(t.value).menu[0].id;
  render();
});

SwiggyMCP.init().then((s) => {
  const el = document.getElementById('mcpmode');
  if (s.live) { el.textContent = s.realOrders ? 'MCP: LIVE · real orders ON' : 'MCP: LIVE · orders dry-run'; el.classList.add('live'); }
  refreshList();
});
render();
