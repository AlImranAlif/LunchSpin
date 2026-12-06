export interface FoodItem {
  id: string;
  name: string;
  enabled: boolean;
  imageUrl?: string;
}

export interface RestaurantMenuItem {
  id: string;
  actualName: string;
  canonicalFoodId?: string;
  category?: string;
  priceBDT?: number;
  available: boolean;
  source?: string;
  sourceUrl?: string;
  lastVerifiedAt: string;
}

export interface Restaurant {
  id: string;
  name: string;
  address?: string;
  location?: string;
  latitude?: number;
  longitude?: number;
  phone?: string;
  website?: string;
  imageUrl?: string;
  enabled: boolean;
  googlePlaceId?: string;
  menu: RestaurantMenuItem[];
}

export interface LunchHistoryEntry {
  id: string;
  dateISO: string;
  foodId: string;
  foodName: string;
  menuItemId: string;
  menuItemName: string;
  restaurantId: string;
  restaurantName: string;
  priceBDT?: number;
}

export interface WheelSegment {
  id: string;
  label: string;
  sublabel?: string;
  imageUrl?: string;
  weight: number;
  color: string;
  textColor: string;
}
