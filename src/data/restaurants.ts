import type { MenuItem, Restaurant } from '@/types';
import { PHOTOS, type PhotoKey } from './photos';

type Dish = [name: string, price: number, veg: boolean, photo: PhotoKey | null, sealed?: boolean];
type Partner = Pick<Restaurant, 'id' | 'name' | 'cuisine' | 'rating' | 'eta' | 'km' | 'capacity' | 'nightNote'> & { photo: PhotoKey; lateNight?: boolean; outside?: boolean; dishes: Dish[] };

const toMenu = (restaurantId: string, dishes: Dish[]): MenuItem[] =>
  dishes.map(([name, price, veg, photo, sealed = false], i) => ({
    id: `${restaurantId}:${i}`, name, price, veg, sealed, photo: photo ? PHOTOS[photo] : undefined, category: 'Menu', orderable: true,
  }));

const partner = ({ dishes, photo, lateNight = false, outside = false, ...p }: Partner): Restaurant => ({
  ...p, live: false, outside, photo: PHOTOS[photo], open: { evening: true, night: lateNight }, menu: toMenu(p.id, dishes),
});

/** Fictional campus partner outlets, shown with representative dish photos from Swiggy. */
export const PARTNERS: Restaurant[] = [
  partner({ id: 'r1', name: 'Biryani Bhavan', cuisine: 'Biryani, Mughlai', rating: 4.4, eta: 32, km: 2.1, capacity: 0.9, photo: 'dumBiryani',
    dishes: [['Chicken Dum Biryani', 220, false, 'dumBiryani'], ['Paneer Biryani', 190, true, 'paneerBiryani'], ['Veg Raita', 40, true, 'raita'], ['Gulab Jamun (2)', 60, true, 'gulabJamun', true]] }),
  partner({ id: 'r2', name: 'Dosa Corner', cuisine: 'South Indian', rating: 4.2, eta: 24, km: 1.4, capacity: 0.8, photo: 'masalaDosa',
    dishes: [['Masala Dosa', 90, true, 'masalaDosa'], ['Idli Vada Combo', 80, true, 'idliVada'], ['Filter Coffee', 35, true, 'filterCoffee'], ['Ghee Podi Dosa', 110, true, 'podiDosa']] }),
  partner({ id: 'r3', name: 'Cake Walk Bakery', cuisine: 'Bakery, Desserts', rating: 4.6, eta: 22, km: 1.1, capacity: 0.7, photo: 'tiramisu', lateNight: true, nightNote: 'Snacks, open till 1 AM',
    dishes: [['Choco Lava Cake', 120, true, 'chocoLava', true], ['Tiramisu Cup', 140, true, 'tiramisu', true], ['Veg Puff', 35, true, 'vegPuff', true], ['Cold Coffee', 90, true, 'coldCoffee']] }),
  partner({ id: 'r4', name: 'Burger Barn', cuisine: 'Burgers, Fries', rating: 3.6, eta: 28, km: 1.9, capacity: 0.5, photo: 'zinger',
    dishes: [['Aloo Tikki Burger', 99, true, 'alooTikki'], ['Chicken Zinger', 169, false, 'zinger'], ['Peri Peri Fries', 89, true, 'fries'], ['Coke (300ml)', 40, true, 'coke', true]] }),
  partner({ id: 'r5', name: 'Pizza Point', cuisine: 'Pizza, Italian', rating: 4.0, eta: 35, km: 2.6, capacity: 0.7, photo: 'farmhouse',
    dishes: [['Margherita (Reg)', 199, true, 'margherita'], ['Farmhouse (Reg)', 269, true, 'farmhouse'], ['Garlic Bread', 99, true, 'garlicBread'], ['Pepsi (300ml)', 40, true, 'pepsi', true]] }),
  partner({ id: 'r6', name: 'Midnight Mughlai', cuisine: 'North Indian, Full meals', rating: 4.3, eta: 38, km: 2.8, capacity: 0.8, photo: 'butterChicken', lateNight: true, nightNote: 'On the Saturday rota',
    dishes: [['Butter Chicken + 2 Roti', 249, false, 'butterChicken'], ['Dal Makhani + 2 Roti', 179, true, 'dalMakhani'], ['Paneer Tikka Roll', 129, true, 'paneerRoll'], ['Jeera Rice', 99, true, 'jeeraRice']] }),
  partner({ id: 'r7', name: 'Roll Express', cuisine: 'Rolls, Wraps', rating: 4.1, eta: 30, km: 2.2, capacity: 0.7, photo: 'chickenRoll', nightNote: 'Rota: Monday and Sunday',
    dishes: [['Egg Roll', 70, false, 'eggRoll'], ['Chicken Kathi Roll', 110, false, 'chickenRoll'], ['Paneer Roll', 95, true, 'paneerRoll']] }),
  partner({ id: 'r8', name: 'South Spice', cuisine: 'Andhra, Meals', rating: 4.3, eta: 55, km: 7, capacity: 0.8, photo: 'andhraMeals', outside: true,
    dishes: [['Andhra Meals', 160, true, 'andhraMeals'], ['Chicken Fry Piece Biryani', 240, false, 'fryBiryani']] }),
  partner({ id: 'r9', name: 'Kebab Nation', cuisine: 'Kebabs, Mughlai', rating: 4.5, eta: 60, km: 9, capacity: 0.9, photo: 'kebab', outside: true,
    dishes: [['Galouti Kebab Platter', 320, false, 'kebab'], ['Veg Seekh Platter', 260, true, 'vegSeekh']] }),
];
/** Partners inside the normal delivery radius. */
export const NEARBY_PARTNERS = PARTNERS.filter((r) => !r.outside);
