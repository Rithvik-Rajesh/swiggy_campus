import type { Listing, MarketItem } from '@/types';
import { PHOTOS } from './photos';

const MINUTE = 60_000;

export const createListings = (): Listing[] => [
  { id: 'b1', title: 'Tiramisu Cup', photo: PHOTOS.tiramisu, original: 140, start: 70, seller: 'Rohan, Block A', endsAt: Date.now() + 12 * MINUTE, bids: [{ who: 'Ishaan, Block B', amount: 85 }], closed: false },
  { id: 'b2', title: 'Choco Lava Cake', photo: PHOTOS.chocoLava, original: 120, start: 60, seller: 'Sana, Block D', endsAt: Date.now() + 9 * MINUTE, bids: [], closed: false },
  { id: 'b3', title: 'Mysore Pak Gift Box', photo: PHOTOS.mysorePak, original: 150, start: 80, seller: 'Dev, Block C', endsAt: Date.now() + 14 * MINUTE, bids: [{ who: 'Neha, Block C', amount: 95 }, { who: 'Arjun, Block A', amount: 110 }], closed: false },
];

export const MARKET: MarketItem[] = [
  { id: 'k1', name: 'Cashew Pakoda', price: 45, stock: 14, photo: PHOTOS.cashewPakoda }, { id: 'k2', name: 'Rasgulla Tin', price: 60, stock: 3, photo: PHOTOS.rasgulla },
  { id: 'k3', name: 'Cold Coffee Bottle', price: 70, stock: 9, photo: PHOTOS.coldCoffeeBottle }, { id: 'k4', name: 'Cinnamon Cookies', price: 45, stock: 2, photo: PHOTOS.cookies },
  { id: 'k5', name: 'Instant Noodle Cup', price: 50, stock: 11, photo: PHOTOS.noodles }, { id: 'k6', name: 'Sweet Lime Juice', price: 40, stock: 7, photo: PHOTOS.juice },
];
