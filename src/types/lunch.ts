export interface FoodItem {
  id: string;
  name: string;
  enabled: boolean;
  imageUrl?: string;
}

export interface RestaurantOffer {
  foodId: string;
  price?: number;
}

export interface Restaurant {
  id: string;
  name: string;
  enabled: boolean;
  address?: string;
  imageUrl?: string;
  offers: RestaurantOffer[];
  isSample?: boolean;
}

export interface LunchHistoryEntry {
  id: string;
  dateISO: string;
  restaurantId: string;
  restaurantName: string;
  itemId: string;
  itemName: string;
  price?: number;
  imageUrl?: string;
}

export interface WheelSegment {
  id: string;
  label: string;
  sublabel?: string;
  weight: number;
  color: string;
  textColor: string;
}
