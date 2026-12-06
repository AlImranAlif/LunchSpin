import type { Restaurant } from '../types/lunch';

export interface WheelPaletteColor {
  bg: string;
  text: string;
}

// Curated culinary wheel palette with WCAG AA contrast text pairings
export const WHEEL_PALETTE: WheelPaletteColor[] = [
  { bg: '#EA580C', text: '#FFFFFF' }, // Saffron Tangerine
  { bg: '#0F766E', text: '#FFFFFF' }, // Deep Cardamom Teal
  { bg: '#D97706', text: '#FFFFFF' }, // Turmeric Amber
  { bg: '#1D4ED8', text: '#FFFFFF' }, // Cobalt Blue
  { bg: '#BE123C', text: '#FFFFFF' }, // Sumac Berry
  { bg: '#15803D', text: '#FFFFFF' }, // Fresh Basil
  { bg: '#7C2D12', text: '#FFFFFF' }, // Roasted Espresso
  { bg: '#6D28D9', text: '#FFFFFF' }, // Tamarind Plum
];

export function createSampleRestaurants(): Restaurant[] {
  return [
    {
      id: 'sample-rest-1',
      name: 'Banani Kitchen (Sample)',
      enabled: true,
      isSample: true,
      items: [
        { id: 'sample-1-1', name: 'Beef Bhuna Khichuri', price: 260, enabled: true },
        { id: 'sample-1-2', name: 'Chicken Roast & Polao', price: 240, enabled: true },
        { id: 'sample-1-3', name: 'Mutton Tehari', price: 290, enabled: true },
        { id: 'sample-1-4', name: 'Fish Curry Meal', price: 220, enabled: true },
      ],
    },
    {
      id: 'sample-rest-2',
      name: 'Road 11 Grill (Sample)',
      enabled: true,
      isSample: true,
      items: [
        { id: 'sample-2-1', name: 'Peri Peri Chicken Bowl', price: 380, enabled: true },
        { id: 'sample-2-2', name: 'Beef Steak Rice Platter', price: 450, enabled: true },
        { id: 'sample-2-3', name: 'Smoked Chicken Wrap', price: 280, enabled: true },
        { id: 'sample-2-4', name: 'Garlic Butter Rice & Wings', price: 340, enabled: true },
      ],
    },
    {
      id: 'sample-rest-3',
      name: 'Kemal Ataturk Wraps (Sample)',
      enabled: true,
      isSample: true,
      items: [
        { id: 'sample-3-1', name: 'Chicken Shawarma Plate', price: 290, enabled: true },
        { id: 'sample-3-2', name: 'Falafel Hummus Box', price: 250, enabled: true },
        { id: 'sample-3-3', name: 'Loaded Beef Doner', price: 340, enabled: true },
      ],
    },
    {
      id: 'sample-rest-4',
      name: 'Wok & Noodle Corner (Sample)',
      enabled: true,
      isSample: true,
      items: [
        { id: 'sample-4-1', name: 'Thai Basil Chicken Rice', price: 320, enabled: true },
        { id: 'sample-4-2', name: 'Beef Chow Mein', price: 300, enabled: true },
        { id: 'sample-4-3', name: 'Cashew Nut Salad Bowl', price: 360, enabled: true },
        { id: 'sample-4-4', name: 'Szechuan Fried Rice Set', price: 330, enabled: true },
      ],
    },
  ];
}
