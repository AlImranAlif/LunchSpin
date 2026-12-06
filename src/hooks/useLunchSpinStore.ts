import { useCallback, useEffect, useMemo, useState } from 'react';
import type { FoodItem, LunchHistoryEntry, Restaurant, RestaurantMenuItem } from '../types/lunch';

const STORAGE_KEY = 'lunchspin_store_v1';
interface StoreState { foods: FoodItem[]; restaurants: Restaurant[]; history: LunchHistoryEntry[] }
type SavedRestaurant = Partial<Restaurant> & {
  id: string; name: string; isSample?: boolean;
  items?: Array<{ id: string; name: string; price?: number; enabled?: boolean }>;
  offers?: Array<{ foodId: string; price?: number }>;
};
type SavedHistory = Partial<LunchHistoryEntry> & {
  id: string; dateISO: string; itemId?: string; itemName?: string; restaurantId?: string; restaurantName?: string; price?: number;
};
const newId = (prefix: string) => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

function migrate(raw: { foods?: FoodItem[]; restaurants?: SavedRestaurant[]; history?: SavedHistory[] }): StoreState {
  const savedFoods = (raw.foods ?? []).filter((food) => !food.id.startsWith('sample-food-'));
  const foodsById = new Map(savedFoods.map((food) => [food.id, food]));
  const restaurants = (raw.restaurants ?? [])
    .filter((restaurant) => !restaurant.isSample && !restaurant.id.startsWith('sample-rest-'))
    .map((restaurant): Restaurant => {
      const existingMenu = Array.isArray(restaurant.menu) ? restaurant.menu : undefined;
      const menu: RestaurantMenuItem[] = existingMenu ? existingMenu.map((item) => ({
        ...item,
        canonicalFoodId: item.canonicalFoodId && foodsById.has(item.canonicalFoodId) ? item.canonicalFoodId : undefined,
      })) : (restaurant.offers ?? []).flatMap((offer) => {
        const food = foodsById.get(offer.foodId);
        return food ? [{ id: newId('menu'), actualName: food.name, canonicalFoodId: food.id, priceBDT: offer.price, available: true, lastVerifiedAt: '' }] : [];
      });
      const oldMenu = restaurant.items ?? [];
      const migratedMenu = existingMenu ?? (restaurant.offers?.length ? menu : oldMenu.map((item) => ({
        id: item.id,
        actualName: item.name,
        category: undefined,
        priceBDT: item.price,
        available: item.enabled ?? true,
        lastVerifiedAt: '',
      })));
      return {
        id: restaurant.id,
        name: restaurant.name,
        address: restaurant.address,
        location: restaurant.location,
        latitude: restaurant.latitude,
        longitude: restaurant.longitude,
        phone: restaurant.phone,
        website: restaurant.website,
        imageUrl: restaurant.imageUrl,
        enabled: restaurant.enabled ?? true,
        googlePlaceId: restaurant.googlePlaceId,
        menu: migratedMenu,
      };
    });
  const history = (raw.history ?? []).map((entry): LunchHistoryEntry => ({
    id: entry.id,
    dateISO: entry.dateISO,
    foodId: entry.foodId ?? entry.itemId ?? '',
    foodName: entry.foodName ?? entry.itemName ?? '',
    menuItemId: entry.menuItemId ?? entry.itemId ?? '',
    menuItemName: entry.menuItemName ?? entry.itemName ?? '',
    restaurantId: entry.restaurantId ?? '',
    restaurantName: entry.restaurantName ?? '',
    priceBDT: entry.priceBDT ?? entry.price,
  }));
  return { foods: savedFoods, restaurants, history };
}

function load(): StoreState {
  if (typeof window === 'undefined') return { foods: [], restaurants: [], history: [] };
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) return migrate(JSON.parse(saved));
  } catch { /* Start with an empty local workspace if stored data is invalid. */ }
  return { foods: [], restaurants: [], history: [] };
}

export function useLunchSpinStore() {
  const [state, setState] = useState<StoreState>(load);
  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Storage can be full or unavailable. */ }
  }, [state]);

  const addFood = useCallback((name: string, imageUrl?: string) => {
    if (!name.trim()) return;
    setState((current) => ({ ...current, foods: [...current.foods, { id: newId('food'), name: name.trim(), enabled: true, imageUrl: imageUrl?.trim() || undefined }] }));
  }, []);
  const updateFood = useCallback((id: string, name: string, imageUrl?: string) => {
    if (!name.trim()) return;
    setState((current) => ({ ...current, foods: current.foods.map((food) => food.id === id ? { ...food, name: name.trim(), imageUrl: imageUrl?.trim() || undefined } : food) }));
  }, []);
  const deleteFood = useCallback((id: string) => setState((current) => ({ ...current, foods: current.foods.filter((food) => food.id !== id), restaurants: current.restaurants.map((restaurant) => ({ ...restaurant, menu: restaurant.menu.map((item) => item.canonicalFoodId === id ? { ...item, canonicalFoodId: undefined } : item) })) })), []);
  const toggleFood = useCallback((id: string) => setState((current) => ({ ...current, foods: current.foods.map((food) => food.id === id ? { ...food, enabled: !food.enabled } : food) })), []);

  const addRestaurant = useCallback((restaurant: Omit<Restaurant, 'id' | 'menu'>) => setState((current) => ({ ...current, restaurants: [{ ...restaurant, id: newId('rest'), menu: [] }, ...current.restaurants] })), []);
  const updateRestaurant = useCallback((id: string, patch: Omit<Restaurant, 'id' | 'menu'>) => setState((current) => ({ ...current, restaurants: current.restaurants.map((restaurant) => restaurant.id === id ? { ...restaurant, ...patch } : restaurant) })), []);
  const deleteRestaurant = useCallback((id: string) => setState((current) => ({ ...current, restaurants: current.restaurants.filter((restaurant) => restaurant.id !== id) })), []);
  const toggleRestaurant = useCallback((id: string) => setState((current) => ({ ...current, restaurants: current.restaurants.map((restaurant) => restaurant.id === id ? { ...restaurant, enabled: !restaurant.enabled } : restaurant) })), []);
  const addMenuItem = useCallback((restaurantId: string, entry: Omit<RestaurantMenuItem, 'id'>) => setState((current) => ({ ...current, restaurants: current.restaurants.map((restaurant) => restaurant.id === restaurantId ? { ...restaurant, menu: [...restaurant.menu, { ...entry, id: newId('menu') }] } : restaurant) })), []);
  const updateMenuItem = useCallback((restaurantId: string, itemId: string, patch: Omit<RestaurantMenuItem, 'id'>) => setState((current) => ({ ...current, restaurants: current.restaurants.map((restaurant) => restaurant.id === restaurantId ? { ...restaurant, menu: restaurant.menu.map((item) => item.id === itemId ? { ...item, ...patch } : item) } : restaurant) })), []);
  const deleteMenuItem = useCallback((restaurantId: string, itemId: string) => setState((current) => ({ ...current, restaurants: current.restaurants.map((restaurant) => restaurant.id === restaurantId ? { ...restaurant, menu: restaurant.menu.filter((item) => item.id !== itemId) } : restaurant) })), []);

  const logLunchChoice = useCallback((entry: Omit<LunchHistoryEntry, 'id' | 'dateISO'>) => {
    const created = { ...entry, id: newId('hist'), dateISO: new Date().toISOString() };
    setState((current) => ({ ...current, history: [created, ...current.history] }));
    return created;
  }, []);
  const deleteHistoryEntry = useCallback((id: string) => setState((current) => ({ ...current, history: current.history.filter((entry) => entry.id !== id) })), []);
  const clearHistory = useCallback(() => setState((current) => ({ ...current, history: [] })), []);
  const activeFoods = useMemo(() => state.foods.filter((food) => food.enabled), [state.foods]);

  return { ...state, activeFoods, addFood, updateFood, deleteFood, toggleFood, addRestaurant, updateRestaurant, deleteRestaurant, toggleRestaurant, addMenuItem, updateMenuItem, deleteMenuItem, logLunchChoice, deleteHistoryEntry, clearHistory };
}
