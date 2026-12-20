export type Clock = 'evening' | 'night';

export interface MenuItem {
  id: string;
  name: string;
  price: number;
  veg: boolean;
  /** Sealed or packaged, so it can be resold on the Bid Board. */
  sealed: boolean;
  photo?: string;
  description?: string;
  rating?: number;
  category: string;
  /** False when the dish needs size or add-on choices this app does not support yet. */
  orderable: boolean;
  /** Swiggy's own id. Only on live items. */
  swiggyId?: string;
}

export interface Restaurant {
  id: string;
  swiggyId?: string;
  /** True for real Swiggy restaurants, false for the fictional campus partners. */
  live: boolean;
  name: string;
  cuisine: string;
  rating: number;
  ratingCount?: string;
  eta: number;
  km: number;
  area?: string;
  costForTwo?: string;
  photo?: string;
  open: Record<Clock, boolean>;
  /** Outside the normal delivery radius; only available through Feast. */
  outside: boolean;
  capacity: number;
  nightNote?: string;
  menu: MenuItem[];
}

export interface Pass { id: 'owl' | 'plus'; name: string; price: number; handoffs: number; perks: string[] }
export type MealName = 'Breakfast' | 'Lunch' | 'Dinner';
export interface MarketItem { id: string; name: string; price: number; stock: number; photo?: string }
export interface Bid { who: string; amount: number }

export interface Listing {
  id: string; title: string; photo?: string; original: number; start: number; seller: string;
  endsAt: number; bids: Bid[]; closed: boolean; winner?: string; mine?: boolean;
}

export type OrderSource = 'solo' | 'room' | 'feast';
/** Item id -> quantity. */
export type Quantities = Record<string, number>;

export interface Order {
  id: string; restaurantId: string; restaurantName: string; photo?: string; source: OrderSource;
  point: string; total: number; step: number; dryRun: boolean;
  lines: { name: string; quantity: number; veg: boolean }[];
}

export interface SwiggyStatus { connected: boolean; realOrders: boolean }
