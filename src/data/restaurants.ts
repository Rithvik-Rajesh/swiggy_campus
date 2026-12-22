import type { MenuItem, Restaurant } from '@/types';
import { PHOTOS, type PhotoKey } from './photos';

type Dish = [name: string, price: number, veg: boolean, photo: PhotoKey | null, sealed?: boolean];
type Partner = Pick<Restaurant, 'id' | 'name' | 'cuisine' | 'rating' | 'eta' | 'km' | 'capacity' | 'nightNote'> & { photo: PhotoKey; lateNight?: boolean; outside?: boolean; dishes: Dish[] };

const DESCRIPTIONS: Record<string, string> = {
  'Chicken Dum Biryani': 'Slow-cooked basmati, bone-in chicken, fried onions and a boiled egg.', 'Paneer Biryani': 'Spiced paneer layered with saffron rice and mint.',
  'Mint Raita': 'Cool curd with fresh mint and roasted cumin.', 'Gulab Jamun (2)': 'Two warm milk dumplings in cardamom syrup.',
  'Masala Dosa': 'Crisp dosa with potato masala, sambar and coconut chutney.', 'Idli Vada Combo': 'Two idlis and a vada with sambar and chutney.',
  'Filter Coffee': 'Strong decoction with frothy hot milk.', 'Ghee Podi Dosa': 'Roasted in ghee and dusted with spicy gunpowder.', 'South Indian Thali': 'Rice, sambar, rasam, two vegetables, curd and papad.',
  'Choco Lava Cake': 'Dark chocolate cake with a molten centre.', 'Tiramisu Cup': 'Coffee-soaked sponge, cream and cocoa.', 'Jam Butter Cookies': 'Shortbread with a strawberry jam centre. Pack of 6.', 'Cold Coffee': 'Thick, blended and topped with cream.',
  'Aloo Tikki Burger': 'Crisp potato patty, onion, tomato and house sauce.', 'Chicken Zinger': 'Crunchy fried chicken fillet with lettuce and mayo.', 'Peri Peri Fries': 'Salted fries tossed in peri peri spice.', 'Coke (475ml)': 'Chilled bottle.',
  'Margherita (Reg)': 'Tomato, mozzarella and basil. Serves one.', 'Farmhouse (Reg)': 'Onion, capsicum, tomato and mushroom. Serves one.', 'Garlic Bread': 'Buttery, herby and baked fresh.', 'Pepsi (300ml)': 'Chilled can.',
  'Butter Chicken + 2 Roti': 'Creamy tomato gravy, tandoori chicken and two rotis.', 'Dal Makhani + 2 Roti': 'Black lentils simmered overnight, with two rotis.', 'Paneer Tikka Roll': 'Smoky paneer, onions and mint chutney in a paratha.', 'Jeera Rice': 'Basmati tempered with cumin and ghee.',
  'Egg Roll': 'Egg-coated paratha with onions, chilli and lime.', 'Chicken Kathi Roll': 'Char-grilled chicken in a flaky paratha.', 'Paneer Roll': 'Spiced paneer and crunchy onions.',
  'Andhra Meals': 'Rice with pappu, pickle, vegetables and curd.', 'Chicken Fry Piece Biryani': 'Spicy fried chicken over fragrant biryani rice.',
  'Galouti Kebab Platter': 'Melt-in-the-mouth kebabs with ulte tawa paratha.', 'Veg Seekh Platter': 'Char-grilled vegetable seekh with mint chutney.',
};

const toMenu = (restaurantId: string, dishes: Dish[]): MenuItem[] =>
  dishes.map(([name, price, veg, photo, sealed = false], i) => ({
    id: `${restaurantId}:${i}`, name, price, veg, sealed, photo: photo ? PHOTOS[photo] : undefined, description: DESCRIPTIONS[name], category: 'Menu', orderable: true,
  }));

const partner = ({ dishes, photo, lateNight = false, outside = false, ...p }: Partner): Restaurant => ({
  ...p, live: false, outside, photo: PHOTOS[photo], open: { evening: true, night: lateNight }, menu: toMenu(p.id, dishes),
});

/** Fictional campus partner outlets, shown with representative dish photos from Swiggy. */
export const PARTNERS: Restaurant[] = [
  partner({ id: 'r1', name: 'Biryani Bhavan', cuisine: 'Biryani, Mughlai', rating: 4.4, eta: 32, km: 2.1, capacity: 0.9, photo: 'dumBiryani',
    dishes: [['Chicken Dum Biryani', 220, false, 'dumBiryani'], ['Paneer Biryani', 190, true, 'paneerBiryani'], ['Mint Raita', 40, true, 'raita'], ['Gulab Jamun (2)', 60, true, 'gulabJamun', true]] }),
  partner({ id: 'r2', name: 'Dosa Corner', cuisine: 'South Indian', rating: 4.2, eta: 24, km: 1.4, capacity: 0.8, photo: 'masalaDosa',
    dishes: [['Masala Dosa', 90, true, 'masalaDosa'], ['Idli Vada Combo', 80, true, 'idliVada'], ['Filter Coffee', 35, true, 'filterCoffee'], ['Ghee Podi Dosa', 110, true, 'podiDosa'], ['South Indian Thali', 140, true, 'andhraMeals']] }),
  partner({ id: 'r3', name: 'Cake Walk Bakery', cuisine: 'Bakery, Desserts', rating: 4.6, eta: 22, km: 1.1, capacity: 0.7, photo: 'tiramisu', lateNight: true, nightNote: 'Snacks, open till 1 AM',
    dishes: [['Choco Lava Cake', 120, true, 'chocoLava', true], ['Tiramisu Cup', 140, true, 'tiramisu', true], ['Jam Butter Cookies', 85, true, 'jamCookies', true], ['Cold Coffee', 90, true, 'coldCoffee']] }),
  partner({ id: 'r4', name: 'Burger Barn', cuisine: 'Burgers, Fries', rating: 3.6, eta: 28, km: 1.9, capacity: 0.5, photo: 'zinger',
    dishes: [['Aloo Tikki Burger', 99, true, 'alooTikki'], ['Chicken Zinger', 169, false, 'zinger'], ['Peri Peri Fries', 89, true, 'fries'], ['Coke (475ml)', 40, true, 'coke', true]] }),
  partner({ id: 'r5', name: 'Pizza Point', cuisine: 'Pizza, Italian', rating: 4.0, eta: 35, km: 2.6, capacity: 0.7, photo: 'farmhouse',
    dishes: [['Margherita (Reg)', 199, true, 'margherita'], ['Farmhouse (Reg)', 269, true, 'farmhouse'], ['Garlic Bread', 99, true, 'garlicBread'], ['Pepsi (300ml)', 40, true, 'pepsi', true]] }),
  partner({ id: 'r6', name: 'Midnight Mughlai', cuisine: 'North Indian, Full meals', rating: 4.3, eta: 38, km: 2.8, capacity: 0.8, photo: 'butterChicken', lateNight: true, nightNote: 'On the Saturday rota',
    dishes: [['Butter Chicken + 2 Roti', 249, false, 'butterChicken'], ['Dal Makhani + 2 Roti', 179, true, 'dalMakhani'], ['Paneer Tikka Roll', 129, true, 'paneerRoll'], ['Jeera Rice', 99, true, 'jeeraRice']] }),
  partner({ id: 'r7', name: 'Roll Express', cuisine: 'Rolls, Wraps', rating: 4.1, eta: 30, km: 2.2, capacity: 0.7, photo: 'chickenRoll',
    dishes: [['Egg Roll', 70, false, 'eggRoll'], ['Chicken Kathi Roll', 110, false, 'chickenRoll'], ['Paneer Roll', 95, true, 'paneerRoll']] }),
  partner({ id: 'r8', name: 'South Spice', cuisine: 'Andhra, Meals', rating: 4.3, eta: 55, km: 7, capacity: 0.8, photo: 'andhraMeals', outside: true,
    dishes: [['Andhra Meals', 160, true, 'andhraMeals'], ['Chicken Fry Piece Biryani', 240, false, 'fryBiryani']] }),
  partner({ id: 'r9', name: 'Kebab Nation', cuisine: 'Kebabs, Mughlai', rating: 4.5, eta: 60, km: 9, capacity: 0.9, photo: 'kebab', outside: true,
    dishes: [['Galouti Kebab Platter', 270, false, 'kebab'], ['Veg Seekh Platter', 260, true, 'vegSeekh']] }),
];
/** Partners inside the normal delivery radius. */
export const NEARBY_PARTNERS = PARTNERS.filter((r) => !r.outside);
