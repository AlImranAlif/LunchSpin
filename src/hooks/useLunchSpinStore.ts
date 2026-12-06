import { useCallback, useEffect, useMemo, useState } from 'react';
import { createSampleData } from '../data/sampleData';
import type { FoodItem, LunchHistoryEntry, Restaurant } from '../types/lunch';

const STORAGE_KEY = 'lunchspin_store_v1';
interface StoreState { foods: FoodItem[]; restaurants: Restaurant[]; history: LunchHistoryEntry[] }
type LegacyRestaurant = { id: string; name: string; enabled?: boolean; address?: string; imageUrl?: string; isSample?: boolean; items?: Array<{ id: string; name: string; price?: number; enabled?: boolean }> };
const newId = (prefix: string) => `${prefix}-${crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;

function migrate(raw: { foods?: FoodItem[]; restaurants?: LegacyRestaurant[]; history?: LunchHistoryEntry[] }): StoreState {
  if (Array.isArray(raw.foods) && Array.isArray(raw.restaurants)) {
    return { foods: raw.foods, restaurants: raw.restaurants as Restaurant[], history: raw.history ?? [] };
  }

  const foods: FoodItem[] = [];
  const oldToFood = new Map<string, string>();
  const restaurants = (raw.restaurants ?? []).map((old) => {
    const offers = (old.items ?? []).map((item) => {
      const key = item.name.trim().toLocaleLowerCase();
      let food = foods.find((entry) => entry.name.trim().toLocaleLowerCase() === key);
      if (!food) {
        food = { id: item.id, name: item.name, enabled: item.enabled ?? true };
        foods.push(food);
      } else food.enabled = food.enabled || (item.enabled ?? true);
      oldToFood.set(item.id, food.id);
      return { foodId: food.id, price: item.price };
    });
    return { id: old.id, name: old.name, enabled: old.enabled ?? true, address: old.address, imageUrl: old.imageUrl, isSample: old.isSample, offers };
  });
  const history = (raw.history ?? []).map((entry) => ({ ...entry, itemId: oldToFood.get(entry.itemId) ?? entry.itemId }));
  return { foods, restaurants, history };
}

function load(): StoreState {
  if (typeof window !== 'undefined') {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) return migrate(JSON.parse(saved));
    } catch { /* Use starter data when saved data cannot be read. */ }
  }
  return { ...createSampleData(), history: [] };
}

export function useLunchSpinStore() {
  const [state, setState] = useState<StoreState>(load);
  useEffect(() => {
    try { window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch { /* Storage can be full or unavailable. */ }
  }, [state]);

  const addFood = useCallback((name: string, imageUrl?: string) => {
    const trimmed = name.trim(); if (!trimmed) return;
    setState((s) => ({ ...s, foods: [...s.foods, { id: newId('food'), name: trimmed, enabled: true, imageUrl: imageUrl?.trim() || undefined }] }));
  }, []);
  const updateFood = useCallback((id: string, name: string, imageUrl?: string) => {
    if (!name.trim()) return;
    setState((s) => ({ ...s, foods: s.foods.map((f) => f.id === id ? { ...f, name: name.trim(), imageUrl: imageUrl?.trim() || undefined } : f) }));
  }, []);
  const deleteFood = useCallback((id: string) => setState((s) => ({ ...s, foods: s.foods.filter((f) => f.id !== id), restaurants: s.restaurants.map((r) => ({ ...r, offers: r.offers.filter((o) => o.foodId !== id) })) })), []);
  const toggleFood = useCallback((id: string) => setState((s) => ({ ...s, foods: s.foods.map((f) => f.id === id ? { ...f, enabled: !f.enabled } : f) })), []);

  const addRestaurant = useCallback((name: string, address?: string, imageUrl?: string) => {
    if (!name.trim()) return;
    setState((s) => ({ ...s, restaurants: [{ id: newId('rest'), name: name.trim(), enabled: true, address: address?.trim() || undefined, imageUrl: imageUrl?.trim() || undefined, offers: [] }, ...s.restaurants] }));
  }, []);
  const updateRestaurant = useCallback((id: string, name: string, address?: string, imageUrl?: string) => {
    if (!name.trim()) return;
    setState((s) => ({ ...s, restaurants: s.restaurants.map((r) => r.id === id ? { ...r, name: name.trim(), address: address?.trim() || undefined, imageUrl: imageUrl?.trim() || undefined } : r) }));
  }, []);
  const deleteRestaurant = useCallback((id: string) => setState((s) => ({ ...s, restaurants: s.restaurants.filter((r) => r.id !== id) })), []);
  const toggleRestaurant = useCallback((id: string) => setState((s) => ({ ...s, restaurants: s.restaurants.map((r) => r.id === id ? { ...r, enabled: !r.enabled } : r) })), []);
  const setOffer = useCallback((restaurantId: string, foodId: string, enabled: boolean, price?: number) => setState((s) => ({ ...s, restaurants: s.restaurants.map((r) => {
    if (r.id !== restaurantId) return r;
    const offers = r.offers.filter((offer) => offer.foodId !== foodId);
    return { ...r, offers: enabled ? [...offers, { foodId, price: typeof price === 'number' && Number.isFinite(price) && price >= 0 ? Math.round(price) : undefined }] : offers };
  }) })), []);

  const logLunchChoice = useCallback((entry: Omit<LunchHistoryEntry, 'id' | 'dateISO'>) => {
    const created = { ...entry, id: newId('hist'), dateISO: new Date().toISOString() };
    setState((s) => ({ ...s, history: [created, ...s.history] })); return created;
  }, []);
  const deleteHistoryEntry = useCallback((id: string) => setState((s) => ({ ...s, history: s.history.filter((h) => h.id !== id) })), []);
  const clearHistory = useCallback(() => setState((s) => ({ ...s, history: [] })), []);
  const activeFoods = useMemo(() => state.foods.filter((food) => food.enabled), [state.foods]);

  return { ...state, activeFoods, addFood, updateFood, deleteFood, toggleFood, addRestaurant, updateRestaurant, deleteRestaurant, toggleRestaurant, setOffer, logLunchChoice, deleteHistoryEntry, clearHistory };
}
