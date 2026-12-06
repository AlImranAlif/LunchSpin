import { useCallback, useEffect, useMemo, useState } from 'react';
import { createSampleRestaurants } from '../data/sampleData';
import type {
  LunchHistoryEntry,
  MenuItem,
  Restaurant,
  SpinPreferences,
} from '../types/lunch';

const STORAGE_KEY = 'lunchspin_store_v1';

interface PersistedState {
  initialized: boolean;
  restaurants: Restaurant[];
  history: LunchHistoryEntry[];
  preferences: SpinPreferences;
}

const DEFAULT_PREFERENCES: SpinPreferences = {
  excludeYesterday: true,
  reduceRecentOdds: true,
  soundEnabled: true,
};

function createId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function loadInitialState(): PersistedState {
  if (typeof window === 'undefined') {
    return {
      initialized: true,
      restaurants: createSampleRestaurants(),
      history: [],
      preferences: DEFAULT_PREFERENCES,
    };
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<PersistedState>;
      if (parsed && parsed.initialized && Array.isArray(parsed.restaurants)) {
        return {
          initialized: true,
          restaurants: parsed.restaurants,
          history: Array.isArray(parsed.history) ? parsed.history : [],
          preferences: {
            ...DEFAULT_PREFERENCES,
            ...(parsed.preferences ?? {}),
          },
        };
      }
    }
  } catch {
    // Fall back to clean sample state if localStorage is malformed
  }

  return {
    initialized: true,
    restaurants: createSampleRestaurants(),
    history: [],
    preferences: DEFAULT_PREFERENCES,
  };
}

export function useLunchSpinStore() {
  const [state, setState] = useState<PersistedState>(loadInitialState);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [state]);

  const addRestaurant = useCallback((name: string): string => {
    const trimmed = name.trim();
    if (!trimmed) return '';
    const newId = createId('rest');
    const newRestaurant: Restaurant = {
      id: newId,
      name: trimmed,
      enabled: true,
      isSample: false,
      items: [],
    };
    setState((prev) => ({
      ...prev,
      restaurants: [newRestaurant, ...prev.restaurants],
    }));
    return newId;
  }, []);

  const updateRestaurant = useCallback((id: string, name: string) => {
    const trimmed = name.trim();
    if (!trimmed) return;
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) =>
        r.id === id ? { ...r, name: trimmed, isSample: false } : r
      ),
    }));
  }, []);

  const deleteRestaurant = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.filter((r) => r.id !== id),
    }));
  }, []);

  const toggleRestaurantEnabled = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) =>
        r.id === id ? { ...r, enabled: !r.enabled } : r
      ),
    }));
  }, []);

  const addMenuItem = useCallback(
    (restaurantId: string, name: string, price?: number) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const validPrice =
        typeof price === 'number' && !Number.isNaN(price) && price >= 0
          ? Math.round(price)
          : undefined;
      const newItem: MenuItem = {
        id: createId('item'),
        name: trimmed,
        price: validPrice,
        enabled: true,
      };
      setState((prev) => ({
        ...prev,
        restaurants: prev.restaurants.map((r) =>
          r.id === restaurantId
            ? { ...r, isSample: false, items: [...r.items, newItem] }
            : r
        ),
      }));
    },
    []
  );

  const updateMenuItem = useCallback(
    (restaurantId: string, itemId: string, name: string, price?: number) => {
      const trimmed = name.trim();
      if (!trimmed) return;
      const validPrice =
        typeof price === 'number' && !Number.isNaN(price) && price >= 0
          ? Math.round(price)
          : undefined;
      setState((prev) => ({
        ...prev,
        restaurants: prev.restaurants.map((r) =>
          r.id === restaurantId
            ? {
                ...r,
                isSample: false,
                items: r.items.map((item) =>
                  item.id === itemId
                    ? { ...item, name: trimmed, price: validPrice }
                    : item
                ),
              }
            : r
        ),
      }));
    },
    []
  );

  const deleteMenuItem = useCallback((restaurantId: string, itemId: string) => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.map((r) =>
        r.id === restaurantId
          ? { ...r, items: r.items.filter((item) => item.id !== itemId) }
          : r
      ),
    }));
  }, []);

  const toggleMenuItemEnabled = useCallback(
    (restaurantId: string, itemId: string) => {
      setState((prev) => ({
        ...prev,
        restaurants: prev.restaurants.map((r) =>
          r.id === restaurantId
            ? {
                ...r,
                items: r.items.map((item) =>
                  item.id === itemId ? { ...item, enabled: !item.enabled } : item
                ),
              }
            : r
        ),
      }));
    },
    []
  );

  const clearSampleRestaurants = useCallback(() => {
    setState((prev) => ({
      ...prev,
      restaurants: prev.restaurants.filter((r) => !r.isSample),
    }));
  }, []);

  const restoreSampleRestaurants = useCallback(() => {
    setState((prev) => {
      const samples = createSampleRestaurants();
      const existingIds = new Set(prev.restaurants.map((r) => r.id));
      const toAdd = samples.filter((s) => !existingIds.has(s.id));
      return {
        ...prev,
        restaurants: [...prev.restaurants, ...toAdd],
      };
    });
  }, []);

  const logLunchChoice = useCallback(
    (entry: Omit<LunchHistoryEntry, 'id' | 'dateISO'>): LunchHistoryEntry => {
      const created: LunchHistoryEntry = {
        ...entry,
        id: createId('hist'),
        dateISO: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        history: [created, ...prev.history],
      }));
      return created;
    },
    []
  );

  const deleteHistoryEntry = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      history: prev.history.filter((h) => h.id !== id),
    }));
  }, []);

  const clearHistory = useCallback(() => {
    setState((prev) => ({
      ...prev,
      history: [],
    }));
  }, []);

  const updatePreferences = useCallback((patch: Partial<SpinPreferences>) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
    }));
  }, []);

  const activeRestaurants = useMemo(
    () => state.restaurants.filter((r) => r.enabled),
    [state.restaurants]
  );

  const hasSampleRestaurants = useMemo(
    () => state.restaurants.some((r) => r.isSample),
    [state.restaurants]
  );

  // Most recent logged lunch entry (used for "exclude yesterday's / last pick")
  const lastLunchEntry = useMemo(
    () => (state.history.length > 0 ? state.history[0] : null),
    [state.history]
  );

  // Frequency map of items picked in the last 5 days (or last 7 entries)
  const recentItemPickCounts = useMemo(() => {
    const counts = new Map<string, number>();
    const fiveDaysAgo = Date.now() - 5 * 24 * 60 * 60 * 1000;

    state.history.forEach((entry, index) => {
      const ts = Date.parse(entry.dateISO);
      if (index < 7 || (!Number.isNaN(ts) && ts >= fiveDaysAgo)) {
        counts.set(entry.itemId, (counts.get(entry.itemId) ?? 0) + 1);
      }
    });

    return counts;
  }, [state.history]);

  return {
    restaurants: state.restaurants,
    activeRestaurants,
    history: state.history,
    preferences: state.preferences,
    hasSampleRestaurants,
    lastLunchEntry,
    recentItemPickCounts,
    addRestaurant,
    updateRestaurant,
    deleteRestaurant,
    toggleRestaurantEnabled,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    toggleMenuItemEnabled,
    clearSampleRestaurants,
    restoreSampleRestaurants,
    logLunchChoice,
    deleteHistoryEntry,
    clearHistory,
    updatePreferences,
  };
}
