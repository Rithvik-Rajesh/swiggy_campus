import type { Listing, MarketItem } from '@/types';
import { PHOTOS } from './photos';

const MINUTE = 60_000;

export const createListings = (): Listing[] => [
  { id: 'b1', title: 'Tiramisu Cup', photo: PHOTOS.tiramisu, original: 140, start: 70, seller: 'Rohan, Block A', endsAt: Date.now() + 12 * MINUTE, bids: [{ who: 'Ishaan, Block B', amount: 85 }], closed: false },
  { id: 'b2', title: 'Choco Lava Cake', photo: PHOTOS.chocoLava, original: 120, start: 60, seller: 'Sana, Block D', endsAt: Date.now() + 9 * MINUTE, bids: [], closed: false },
  { id: 'b3', title: 'Festival Gujiya Box', photo: PHOTOS.gujiya, original: 150, start: 80, seller: 'Dev, Block C', endsAt: Date.now() + 14 * MINUTE, bids: [{ who: 'Neha, Block C', amount: 95 }, { who: 'Arjun, Block A', amount: 110 }], closed: false },
];

export const MARKET: MarketItem[] = [
  { id: 'k1', name: 'Masala Peanuts', price: 25, stock: 14, photo: PHOTOS.peanuts }, { id: 'k2', name: 'Bakery Puff', price: 30, stock: 3, photo: PHOTOS.vegPuff },
  { id: 'k3', name: 'Cold Coffee Can', price: 70, stock: 9, photo: PHOTOS.coldCoffee }, { id: 'k4', name: 'Oat Cookies', price: 45, stock: 2, photo: PHOTOS.cookies },
  { id: 'k5', name: 'Instant Noodle Cup', price: 50, stock: 11, photo: PHOTOS.noodles }, { id: 'k6', name: 'Fruit Juice', price: 40, stock: 7, photo: PHOTOS.juice },
];
