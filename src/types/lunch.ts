export interface MenuItem {
  id: string;
  name: string;
  price?: number;
  enabled: boolean;
}

export interface Restaurant {
  id: string;
  name: string;
  enabled: boolean;
  isSample?: boolean;
  items: MenuItem[];
}

export interface LunchHistoryEntry {
  id: string;
  dateISO: string;
  restaurantId: string;
  restaurantName: string;
  itemId: string;
  itemName: string;
  price?: number;
}

export interface SpinPreferences {
  excludeYesterday: boolean;
  reduceRecentOdds: boolean;
  soundEnabled: boolean;
}

export type DecisionStage =
  | 'SELECT_RESTAURANT'
  | 'RESTAURANT_PICKED'
  | 'SELECT_FOOD'
  | 'FOOD_PICKED'
  | 'CONFIRMED';

export interface WheelSegment {
  id: string;
  label: string;
  sublabel?: string;
  weight: number;
  color: string;
  textColor: string;
}
