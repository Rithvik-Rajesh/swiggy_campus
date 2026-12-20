<p align="center">
  <img src="docs/images/hero.jpg" alt="Swiggy Campus: dinner that gets past the gate" width="100%">
</p>

<h1 align="center">Swiggy Campus</h1>

<p align="center">
  <strong>Food ordering for places with a gate, a curfew and four people sharing a room.</strong>
</p>

<p align="center">
  <a href="#why-campus">Why campus</a> ·
  <a href="#features">Features</a> ·
  <a href="#get-started">Get started</a> ·
  <a href="#under-the-hood">Under the hood</a>
</p>

---

## Why campus

Delivery apps assume a doorstep. Hostels have a security desk, a curfew, and a mess that closes before you're hungry.

Swiggy Campus adds what's missing: permitted hand-off points, student reps who carry the last stretch, shared room orders, and kitchens that take turns staying open late.

## Features

### Every handover, accounted for

<img src="docs/images/handoff.jpg" alt="Order tracking with a campus rep scan, and checkout with collection points" width="100%">

Collection points change with campus rules. Before curfew, choose the gate desk or a drop at your block. After it, a verified rep takes custody at the gate and the app shows who has your food.

### One room, one order

<img src="docs/images/rooms.jpg" alt="Food Room with four roommates, and the meal scheduler" width="100%">

Roommates add their own dishes to a single cart and pay one delivery fee. Split by person or let one person cover it. Rooms ordering four or more items unlock a group offer. Planning ahead? Book tomorrow's breakfast, lunch or dinner, and kitchens see the demand early.

### Let the hostel decide

<img src="docs/images/feast.jpg" alt="Campus Feast voting and planning screens" width="100%">

Campus Feast turns a farewell dinner into a fair contest. Students vote, the top five kitchens bid a discount, and winners are scored on votes, price, rating and capacity. The deepest discount doesn't win by default.

### Open when the mess isn't

<img src="docs/images/night.jpg" alt="Late-night home screen and the Bid Board" width="100%">

A rota keeps one kitchen open each night. The Bid Board lets students resell sealed food, capped at what they paid.

### And the rest

| | |
|---|---|
| **Campus Pass** | Monthly plans with free rep hand-offs and cheaper late-night delivery |
| **Hostel Market** | Snacks and essentials from your block's locker |
| **Live Swiggy results** | Connect an account to browse real restaurants, menus and photos near you |
| **Pilot metrics** | Orders, value, hand-offs and savings, counted as you use the demo |

## Get started

You need Node.js 20.9 or later.

```bash
git clone https://github.com/Rithvik-Rajesh/swiggy_campus.git
cd swiggy_campus
npm install
npm run dev
```

Open [localhost:5173](http://localhost:5173). It works straight away with fictional campus kitchens.

**To see real restaurants,** open **More → Demo controls → Connect Swiggy**. Keep the app on port 5173, because the login returns to that address.

**Orders are practice runs.** Nothing is sent to a kitchen or charged. Starting the server with `ALLOW_REAL_ORDERS=1` turns on real cash-on-delivery orders of up to ₹1000 from connected restaurants.

## Under the hood

Next.js 16 · React 19 · TypeScript · Tailwind CSS 4 · Zustand · Motion

```text
src/
├── app/            Routes only; each page renders one screen
├── features/       Screens and their own components, grouped by feature
├── components/
│   ├── ui/         Reusable pieces: Button, Card, Chip, FoodImage…
│   └── layout/     Phone frame, screen wrapper, navigation, cart bar
├── store/          App state, one slice per feature
├── lib/            Pure logic: fees, cart, feast scoring
├── server/swiggy/  Login, tokens and Swiggy calls; never sent to the browser
└── data/           Fictional campus, kitchens and photo links
```

- **One place for the look.** Colours, type and shadows live at the top of [`globals.css`](src/app/globals.css).
- **Private by default.** Swiggy tokens stay in a git-ignored file on your machine, and your saved address never reaches the browser.
- **Built for one person at a time.** Tokens are stored per server, so a public deployment would need separate user sessions first.

---

<sub>An independent prototype, not affiliated with or endorsed by Swiggy. The campus, its kitchens and its students are fictional. Dish photos are served by Swiggy and belong to their owners.</sub>
