import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  Check,
  ChevronDown,
  ChevronUp,
  Pencil,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import type { LunchHistoryEntry, Restaurant } from '../types/lunch';

interface RestaurantManagerProps {
  restaurants: Restaurant[];
  hasSampleRestaurants: boolean;
  lastLunchEntry: LunchHistoryEntry | null;
  focusedRestaurantId: string | null;
  shouldFocusAddInput: boolean;
  onClearFocusTriggers: () => void;
  onAddRestaurant: (name: string) => string;
  onUpdateRestaurant: (id: string, name: string) => void;
  onDeleteRestaurant: (id: string) => void;
  onToggleRestaurantEnabled: (id: string) => void;
  onAddMenuItem: (restaurantId: string, name: string, price?: number) => void;
  onUpdateMenuItem: (
    restaurantId: string,
    itemId: string,
    name: string,
    price?: number
  ) => void;
  onDeleteMenuItem: (restaurantId: string, itemId: string) => void;
  onToggleMenuItemEnabled: (restaurantId: string, itemId: string) => void;
  onClearSamples: () => void;
  onRestoreSamples: () => void;
}

export function RestaurantManager({
  restaurants,
  hasSampleRestaurants,
  lastLunchEntry,
  focusedRestaurantId,
  shouldFocusAddInput,
  onClearFocusTriggers,
  onAddRestaurant,
  onUpdateRestaurant,
  onDeleteRestaurant,
  onToggleRestaurantEnabled,
  onAddMenuItem,
  onUpdateMenuItem,
  onDeleteMenuItem,
  onToggleMenuItemEnabled,
  onClearSamples,
  onRestoreSamples,
}: RestaurantManagerProps) {
  const [newRestName, setNewRestName] = useState('');
  const [expandedId, setExpandedId] = useState<string | null>(
    restaurants[0]?.id ?? null
  );

  // Restaurant edit & delete inline states
  const [editingRestId, setEditingRestId] = useState<string | null>(null);
  const [editingRestName, setEditingRestName] = useState('');
  const [confirmDeleteRestId, setConfirmDeleteRestId] = useState<string | null>(null);

  // Per-restaurant new menu item inputs
  const [newItemDrafts, setNewItemDrafts] = useState<
    Record<string, { name: string; price: string }>
  >({});

  // Menu item inline edit state
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [editingItemName, setEditingItemName] = useState('');
  const [editingItemPrice, setEditingItemPrice] = useState('');

  const addInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (focusedRestaurantId) {
      setExpandedId(focusedRestaurantId);
      onClearFocusTriggers();
    }
  }, [focusedRestaurantId, onClearFocusTriggers]);

  useEffect(() => {
    if (shouldFocusAddInput) {
      addInputRef.current?.focus();
      onClearFocusTriggers();
    }
  }, [shouldFocusAddInput, onClearFocusTriggers]);

  const handleCreateRestaurant = (e: FormEvent) => {
    e.preventDefault();
    if (!newRestName.trim()) return;
    const newId = onAddRestaurant(newRestName);
    setNewRestName('');
    if (newId) setExpandedId(newId);
  };

  const handleSaveRestEdit = (id: string) => {
    if (!editingRestName.trim()) return;
    onUpdateRestaurant(id, editingRestName);
    setEditingRestId(null);
    setEditingRestName('');
  };

  const handleAddItem = (e: FormEvent, restaurantId: string) => {
    e.preventDefault();
    const draft = newItemDrafts[restaurantId] ?? { name: '', price: '' };
    if (!draft.name.trim()) return;
    const parsedPrice = draft.price.trim() ? Number(draft.price) : undefined;
    onAddMenuItem(restaurantId, draft.name, parsedPrice);
    setNewItemDrafts((prev) => ({
      ...prev,
      [restaurantId]: { name: '', price: '' },
    }));
  };

  const handleSaveItemEdit = (restaurantId: string, itemId: string) => {
    if (!editingItemName.trim()) return;
    const parsedPrice = editingItemPrice.trim()
      ? Number(editingItemPrice)
      : undefined;
    onUpdateMenuItem(restaurantId, itemId, editingItemName, parsedPrice);
    setEditingItemId(null);
    setEditingItemName('');
    setEditingItemPrice('');
  };

  return (
    <section
      id="restaurants"
      aria-labelledby="restaurants-heading"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      {/* Section Header */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="restaurants-heading"
            className="text-xl font-bold text-stone-900 sm:text-2xl"
          >
            Restaurants &amp; Menus
          </h2>
          <p className="mt-1 text-sm text-stone-600">
            Add your favorite Banani lunch spots, manage dishes with optional ৳
            prices, and toggle availability anytime.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {hasSampleRestaurants ? (
            <button
              type="button"
              onClick={onClearSamples}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5 text-stone-500" />
              <span>Clear Sample Spots</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={onRestoreSamples}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5 text-stone-500" />
              <span>Load Sample Spots</span>
            </button>
          )}
        </div>
      </div>

      {/* Add Restaurant Bar */}
      <form
        onSubmit={handleCreateRestaurant}
        className="mt-6 flex flex-col gap-3 sm:flex-row"
      >
        <input
          ref={addInputRef}
          type="text"
          value={newRestName}
          onChange={(e) => setNewRestName(e.target.value)}
          placeholder="Add a restaurant name (e.g., Star Kabab Banani, Sultan's Dine...)"
          aria-label="New restaurant name"
          required
          className="min-h-[46px] flex-1 rounded-xl border border-stone-300 bg-stone-50/50 px-4 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1C1917] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 whitespace-nowrap"
        >
          <Plus className="h-4 w-4" />
          <span>Add Restaurant</span>
        </button>
      </form>

      {/* Restaurant Accordion List */}
      <div className="mt-6 divide-y divide-stone-200 border-t border-stone-200">
        {restaurants.length === 0 ? (
          <div className="py-10 text-center">
            <p className="text-sm font-medium text-stone-700">
              Your restaurant list is empty.
            </p>
            <p className="mt-1 text-xs text-stone-500">
              Type a restaurant name above to add one, or load editable sample
              spots to try LunchSpin right away.
            </p>
          </div>
        ) : (
          restaurants.map((rest) => {
            const isExpanded = expandedId === rest.id;
            const activeItemCount = rest.items.filter((i) => i.enabled).length;
            const draft = newItemDrafts[rest.id] ?? { name: '', price: '' };

            return (
              <div key={rest.id} className="py-4">
                {/* Restaurant Row Header */}
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    {/* Enable / Disable Switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={rest.enabled}
                      aria-label={`Enable or disable ${rest.name}`}
                      onClick={() => onToggleRestaurantEnabled(rest.id)}
                      className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 ${
                        rest.enabled ? 'bg-[#EA580C]' : 'bg-stone-200'
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                          rest.enabled ? 'translate-x-5' : 'translate-x-0.5'
                        }`}
                      />
                    </button>

                    {editingRestId === rest.id ? (
                      <div className="flex flex-1 flex-wrap items-center gap-2">
                        <input
                          type="text"
                          value={editingRestName}
                          onChange={(e) => setEditingRestName(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') handleSaveRestEdit(rest.id);
                            if (e.key === 'Escape') setEditingRestId(null);
                          }}
                          aria-label="Edit restaurant name"
                          autoFocus
                          className="min-h-[40px] flex-1 rounded-lg border border-orange-400 bg-white px-3 text-sm font-medium text-stone-900 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => handleSaveRestEdit(rest.id)}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#16A34A] px-3 text-xs font-semibold text-white hover:bg-green-700 whitespace-nowrap"
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>Save</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingRestId(null)}
                          className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-300 px-2.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                          aria-label="Cancel rename"
                        >
                          <X className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedId(isExpanded ? null : rest.id)
                        }
                        className="min-w-0 flex-1 text-left"
                      >
                        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                          <span
                            className={`text-base font-semibold ${
                              rest.enabled
                                ? 'text-stone-900'
                                : 'text-stone-400 line-through'
                            }`}
                          >
                            {rest.name}
                          </span>
                          <span className="text-xs text-stone-500 tabular-nums">
                            {activeItemCount}/{rest.items.length} dishes active
                            {!rest.enabled ? ' · Paused' : ''}
                            {rest.isSample ? ' · Editable sample' : ''}
                          </span>
                        </div>
                      </button>
                    )}
                  </div>

                  {/* Action Controls */}
                  <div className="flex items-center gap-1.5 self-end sm:self-center">
                    {confirmDeleteRestId === rest.id ? (
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => {
                            onDeleteRestaurant(rest.id);
                            setConfirmDeleteRestId(null);
                          }}
                          className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#DC2626] px-3 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                        >
                          <span>Confirm Delete</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRestId(null)}
                          className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-300 px-2.5 text-xs font-medium text-stone-600 hover:bg-stone-50 whitespace-nowrap"
                        >
                          Cancel
                        </button>
                      </div>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            setEditingRestId(rest.id);
                            setEditingRestName(rest.name);
                          }}
                          aria-label={`Rename ${rest.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-900"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteRestId(rest.id)}
                          aria-label={`Delete ${rest.name}`}
                          className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-stone-500 transition-colors hover:bg-red-50 hover:text-[#DC2626]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedId(isExpanded ? null : rest.id)
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-stone-200 px-3 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 whitespace-nowrap"
                        >
                          <span>Menu</span>
                          {isExpanded ? (
                            <ChevronUp className="h-4 w-4" />
                          ) : (
                            <ChevronDown className="h-4 w-4" />
                          )}
                        </button>
                      </>
                    )}
                  </div>
                </div>

                {/* Expanded Menu Items Drawer */}
                {isExpanded && (
                  <div className="mt-4 border-t border-stone-100 pl-0 pt-4 sm:pl-14">
                    {/* Add Dish Form */}
                    <form
                      onSubmit={(e) => handleAddItem(e, rest.id)}
                      className="flex flex-col gap-2.5 sm:flex-row"
                    >
                      <input
                        type="text"
                        value={draft.name}
                        onChange={(e) =>
                          setNewItemDrafts((prev) => ({
                            ...prev,
                            [rest.id]: { ...draft, name: e.target.value },
                          }))
                        }
                        placeholder={`Add menu item for ${rest.name}...`}
                        required
                        className="min-h-[42px] flex-1 rounded-lg border border-stone-300 bg-stone-50/50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={draft.price}
                        onChange={(e) =>
                          setNewItemDrafts((prev) => ({
                            ...prev,
                            [rest.id]: { ...draft, price: e.target.value },
                          }))
                        }
                        placeholder="Price ৳ (opt)"
                        className="min-h-[42px] w-full rounded-lg border border-stone-300 bg-stone-50/50 px-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none sm:w-32 tabular-nums"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-lg bg-[#EA580C] px-4 text-xs font-semibold text-white hover:bg-orange-700 whitespace-nowrap"
                      >
                        <Plus className="h-3.5 w-3.5" />
                        <span>Add Dish</span>
                      </button>
                    </form>

                    {/* Dish List */}
                    {rest.items.length === 0 ? (
                      <p className="mt-4 text-xs text-stone-500">
                        No dishes added yet. Add at least one item above so this
                        restaurant&apos;s food wheel can spin.
                      </p>
                    ) : (
                      <ul className="mt-3 divide-y divide-stone-100">
                        {rest.items.map((item) => {
                          const isLastPicked =
                            lastLunchEntry?.itemId === item.id;

                          return (
                            <li
                              key={item.id}
                              className="flex flex-wrap items-center justify-between gap-3 py-2.5"
                            >
                              {editingItemId === item.id ? (
                                <div className="flex flex-1 flex-wrap items-center gap-2">
                                  <input
                                    type="text"
                                    value={editingItemName}
                                    onChange={(e) =>
                                      setEditingItemName(e.target.value)
                                    }
                                    aria-label="Edit dish name"
                                    autoFocus
                                    className="min-h-[40px] flex-1 rounded-lg border border-orange-400 bg-white px-3 text-sm text-stone-900 focus:outline-none"
                                  />
                                  <input
                                    type="number"
                                    min="0"
                                    step="1"
                                    value={editingItemPrice}
                                    onChange={(e) =>
                                      setEditingItemPrice(e.target.value)
                                    }
                                    placeholder="৳ Price"
                                    aria-label="Edit dish price"
                                    className="min-h-[40px] w-24 rounded-lg border border-orange-400 bg-white px-2.5 text-sm text-stone-900 tabular-nums focus:outline-none"
                                  />
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleSaveItemEdit(rest.id, item.id)
                                    }
                                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-[#16A34A] px-3 text-xs font-semibold text-white hover:bg-green-700 whitespace-nowrap"
                                  >
                                    <Check className="h-3.5 w-3.5" />
                                    <span>Save</span>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => setEditingItemId(null)}
                                    className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-300 px-2.5 text-xs text-stone-600 hover:bg-stone-50"
                                  >
                                    Cancel
                                  </button>
                                </div>
                              ) : (
                                <>
                                  <div className="flex min-w-0 flex-1 items-center gap-3">
                                    <input
                                      type="checkbox"
                                      checked={item.enabled}
                                      onChange={() =>
                                        onToggleMenuItemEnabled(
                                          rest.id,
                                          item.id
                                        )
                                      }
                                      aria-label={`Enable ${item.name}`}
                                      className="h-4 w-4 rounded border-stone-300 text-[#EA580C] focus:ring-orange-600"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <span
                                        className={`text-sm font-medium ${
                                          item.enabled
                                            ? 'text-stone-800'
                                            : 'text-stone-400 line-through'
                                        }`}
                                      >
                                        {item.name}
                                      </span>
                                      <span className="ml-2 text-xs text-stone-500 tabular-nums">
                                        {item.price !== undefined
                                          ? `· ৳${item.price}`
                                          : ''}
                                        {!item.enabled ? ' · Disabled' : ''}
                                        {isLastPicked ? ' · Last picked' : ''}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="flex items-center gap-1">
                                    <button
                                      type="button"
                                      onClick={() => {
                                        setEditingItemId(item.id);
                                        setEditingItemName(item.name);
                                        setEditingItemPrice(
                                          item.price !== undefined
                                            ? String(item.price)
                                            : ''
                                        );
                                      }}
                                      aria-label={`Edit ${item.name}`}
                                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-stone-400 hover:bg-stone-100 hover:text-stone-800"
                                    >
                                      <Pencil className="h-3.5 w-3.5" />
                                    </button>
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onDeleteMenuItem(rest.id, item.id)
                                      }
                                      aria-label={`Remove ${item.name}`}
                                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-stone-400 hover:bg-red-50 hover:text-[#DC2626]"
                                    >
                                      <Trash2 className="h-3.5 w-3.5" />
                                    </button>
                                  </div>
                                </>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </section>
  );
}
