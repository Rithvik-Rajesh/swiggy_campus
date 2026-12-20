// Mock campus + restaurant data (fictional outlets). Replace with live Swiggy MCP responses.
const m = (rid, list) => list.map((x, i) => ({ id: `${rid}:${i}`, name: x[0], price: x[1], veg: x[2], sealed: !!x[3] }));

const DATA = {
  campus: {
    name: 'Greenfield Institute of Technology',
    hostel: 'Block C Hostel',
    rules: {
      evening: { label: 'Gate hand-off open', detail: 'Collect at Gate 2 desk till 11:30 PM, or Block C drop by a campus rep.', points: ['Gate 2 Collection Desk', 'Block C Common Room (campus rep)'] },
      night:   { label: 'Rep hand-off only', detail: 'Hostel entry closed. Orders are handed to a verified rep at Gate 2 (till 1:00 AM).', points: ['Gate 2 Collection Desk (campus rep)'] },
    },
  },

  restaurants: [
    { id: 'r1', name: 'Biryani Bhavan', cuisine: 'Biryani, Mughlai', rating: 4.4, eta: 32, km: 2.1, emoji: '🍛', open: { evening: true, night: false }, outside: false, cap: 0.9, menu: m('r1', [['Chicken Dum Biryani', 220, false], ['Paneer Biryani', 190, true], ['Veg Raita', 40, true], ['Gulab Jamun (2)', 60, true, true]]) },
    { id: 'r2', name: 'Dosa Corner', cuisine: 'South Indian', rating: 4.2, eta: 24, km: 1.4, emoji: '🥞', open: { evening: true, night: false }, outside: false, cap: 0.8, menu: m('r2', [['Masala Dosa', 90, true], ['Idli Vada Combo', 80, true], ['Filter Coffee', 35, true], ['Ghee Podi Dosa', 110, true]]) },
    { id: 'r3', name: 'Cake Walk Bakery', cuisine: 'Bakery, Desserts', rating: 4.6, eta: 22, km: 1.1, emoji: '🧁', open: { evening: true, night: true }, outside: false, cap: 0.7, night: 'Snacks · opt-in till 1 AM', menu: m('r3', [['Choco Lava Cake', 120, true, true], ['Tiramisu Cup', 140, true, true], ['Veg Puff', 35, true, true], ['Cold Coffee', 90, true]]) },
    { id: 'r4', name: 'Burger Barn', cuisine: 'Burgers, Fries', rating: 3.6, eta: 28, km: 1.9, emoji: '🍔', open: { evening: true, night: false }, outside: false, cap: 0.5, menu: m('r4', [['Aloo Tikki Burger', 99, true], ['Chicken Zinger', 169, false], ['Peri Peri Fries', 89, true], ['Coke (300ml)', 40, true, true]]) },
    { id: 'r5', name: 'Pizza Point', cuisine: 'Pizza, Italian', rating: 4.0, eta: 35, km: 2.6, emoji: '🍕', open: { evening: true, night: false }, outside: false, cap: 0.7, menu: m('r5', [['Margherita (Reg)', 199, true], ['Farmhouse (Reg)', 269, true], ['Garlic Bread', 99, true], ['Pepsi (300ml)', 40, true, true]]) },
    { id: 'r6', name: 'Midnight Mughlai', cuisine: 'North Indian · Full meals', rating: 4.3, eta: 38, km: 2.8, emoji: '🌙', open: { evening: true, night: true }, outside: false, cap: 0.8, night: 'Saturday night-shift rota', menu: m('r6', [['Butter Chicken + 2 Roti', 249, false], ['Dal Makhani + 2 Roti', 179, true], ['Paneer Tikka Roll', 129, true], ['Jeera Rice', 99, true]]) },
    { id: 'r7', name: 'Roll Express', cuisine: 'Rolls, Wraps', rating: 4.1, eta: 30, km: 2.2, emoji: '🌯', open: { evening: true, night: false }, outside: false, night: 'Rota: Mon & Sun', cap: 0.7, menu: m('r7', [['Egg Roll', 70, false], ['Chicken Kathi Roll', 110, false], ['Paneer Roll', 95, true]]) },
    { id: 'r8', name: 'South Spice (7 km)', cuisine: 'Andhra, Meals', rating: 4.3, eta: 55, km: 7, emoji: '🍽️', open: { evening: true, night: false }, outside: true, cap: 0.8, menu: m('r8', [['Andhra Meals', 160, true], ['Chicken Fry Piece Biryani', 240, false]]) },
    { id: 'r9', name: 'Kebab Nation (9 km)', cuisine: 'Kebabs, Mughlai', rating: 4.5, eta: 60, km: 9, emoji: '🍢', open: { evening: true, night: false }, outside: true, cap: 0.9, menu: m('r9', [['Galouti Kebab Platter', 320, false], ['Veg Seekh Platter', 260, true]]) },
  ],

  rota: [
    ['Mon', 'Roll Express', 'Rolls'], ['Tue', 'Cake Walk Bakery', 'Snacks'], ['Wed', 'Midnight Mughlai', 'Full meal'],
    ['Thu', 'Biryani Bhavan', 'Full meal'], ['Fri', 'Dosa Corner', 'Tiffin'], ['Sat', 'Midnight Mughlai', 'Full meal'], ['Sun', 'Roll Express', 'Rolls'],
  ],

  // Campus Feast: students vote, shortlisted shops bid with a % discount, selection is weighted.
  feast: {
    name: 'Block C Farewell Dinner', date: 'Saturday, 8:30 PM', headcount: 80, budget: '₹250 / head', point: 'Gate 2 Collection Desk', slots: 3, maxDiscount: 30,
    shops: [
      { rid: 'r9', votes: 61, bid: 8 }, { rid: 'r8', votes: 54, bid: 15 }, { rid: 'r1', votes: 48, bid: 12 },
      { rid: 'r5', votes: 33, bid: 18 }, { rid: 'r4', votes: 21, bid: 28 }, { rid: 'r2', votes: 17, bid: 10 },
    ],
    weights: { votes: 0.35, discount: 0.25, rating: 0.2, capacity: 0.2 },
  },

  bidBoard: [
    { id: 'b1', title: 'Tiramisu Cup (sealed)', emoji: '🍮', orig: 140, start: 70, seller: 'Rohan · Block A', mins: 12, bids: [{ who: 'Ishaan · Block B', amt: 85 }] },
    { id: 'b2', title: 'Choco Lava Cake (sealed)', emoji: '🍫', orig: 120, start: 60, seller: 'Sana · Block D', mins: 9, bids: [] },
    { id: 'b3', title: 'Festival Special Gujiya Box', emoji: '🥮', orig: 150, start: 80, seller: 'Dev · Block C', mins: 14, bids: [{ who: 'Neha · Block C', amt: 95 }, { who: 'Arjun · Block A', amt: 110 }] },
  ],

  market: [
    { id: 'k1', name: 'Masala Peanuts', price: 25, stock: 14, emoji: '🥜' }, { id: 'k2', name: 'Bakery Puff', price: 30, stock: 3, emoji: '🥐' },
    { id: 'k3', name: 'Cold Coffee Can', price: 70, stock: 9, emoji: '🥤' }, { id: 'k4', name: 'Oat Cookies', price: 45, stock: 2, emoji: '🍪' },
    { id: 'k5', name: 'Instant Noodle Cup', price: 50, stock: 11, emoji: '🍜' }, { id: 'k6', name: 'Fruit Juice', price: 40, stock: 7, emoji: '🧃' },
  ],

  passes: [
    { id: 'owl', name: 'Night Owl', price: 99, perks: ['8 free rep hand-offs / month', '₹15 off delivery on After Hours orders', 'Priority for rota restaurants'] },
    { id: 'plus', name: 'Campus Plus', price: 199, perks: ['20 free rep hand-offs / month', 'Free delivery on scheduled meals', 'Early access to Feast voting'] },
  ],

  meals: {
    Breakfast: { cutoff: '9:00 PM tonight', slots: ['7:30 AM', '8:00 AM'] },
    Lunch: { cutoff: '9:00 AM tomorrow', slots: ['12:30 PM', '1:00 PM', '1:30 PM'] },
    Dinner: { cutoff: '4:00 PM tomorrow', slots: ['7:30 PM', '8:30 PM'] },
  },
};
