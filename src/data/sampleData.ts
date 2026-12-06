import type { FoodItem, Restaurant } from '../types/lunch';

export const WHEEL_PALETTE = [
  { bg: '#ea580c', text: '#ffffff' },
  { bg: '#0f766e', text: '#ffffff' },
  { bg: '#d97706', text: '#ffffff' },
  { bg: '#1d4ed8', text: '#ffffff' },
  { bg: '#be123c', text: '#ffffff' },
  { bg: '#15803d', text: '#ffffff' },
  { bg: '#7c2d12', text: '#ffffff' },
  { bg: '#6d28d9', text: '#ffffff' },
];

const menu = [
  ['Kacchi Biryani', 320],
  ['Chicken Burger', 280],
  ['Pizza', 450],
  ['Fried Rice', 260],
  ['Pasta', 340],
  ['Shawarma', 240],
  ['Beef Burger', 360],
  ['Sandwich', 180],
] as const;

export function createSampleData(): { foods: FoodItem[]; restaurants: Restaurant[] } {
  const foods = menu.map(([name], index) => ({
    id: `sample-food-${index + 1}`,
    name,
    enabled: true,
  }));
  const restaurants: Restaurant[] = [
    { id: 'sample-rest-1', name: 'Banani Kitchen', enabled: true, address: 'Banani, Dhaka', isSample: true,
      offers: [foods[0], foods[3], foods[4]].map((food) => ({ foodId: food.id, price: menu.find(([name]) => name === food.name)?.[1] })) },
    { id: 'sample-rest-2', name: 'Road 11 Grill', enabled: true, address: 'Road 11, Banani', isSample: true,
      offers: [foods[1], foods[2], foods[5], foods[6], foods[7]].map((food) => ({ foodId: food.id, price: menu.find(([name]) => name === food.name)?.[1] })) },
  ];
  return { foods, restaurants };
}
