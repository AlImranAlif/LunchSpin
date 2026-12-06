import { ChevronRight, History, Plus, Store } from 'lucide-react';
import type { LunchHistoryEntry, Restaurant } from '../types/lunch';

interface QuickRosterPanelProps {
  restaurants: Restaurant[];
  history: LunchHistoryEntry[];
  onToggleRestaurantEnabled: (id: string) => void;
  onSelectRestaurantForEdit: (id: string) => void;
  onOpenAddRestaurant: () => void;
  onJumpToHistory: () => void;
}

function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return 'Recent';
  const now = new Date();
  const isToday =
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate();

  if (isToday) return 'Today';

  const yesterday = new Date(now);
  yesterday.setDate(now.getDate() - 1);
  const isYesterday =
    date.getFullYear() === yesterday.getFullYear() &&
    date.getMonth() === yesterday.getMonth() &&
    date.getDate() === yesterday.getDate();

  if (isYesterday) return 'Yesterday';

  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

export function QuickRosterPanel({
  restaurants,
  history,
  onToggleRestaurantEnabled,
  onSelectRestaurantForEdit,
  onOpenAddRestaurant,
  onJumpToHistory,
}: QuickRosterPanelProps) {
  const recentFour = history.slice(0, 4);

  return (
    <aside className="flex flex-col gap-6">
      {/* Quick Restaurant Selection Roster */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
          <div className="flex items-center gap-2">
            <Store className="h-4 w-4 text-stone-600" />
            <h2 className="text-base font-semibold text-stone-900">
              Active Restaurants
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenAddRestaurant}
            className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-semibold text-[#EA580C] hover:bg-orange-50 whitespace-nowrap"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>Add</span>
          </button>
        </div>

        {restaurants.length === 0 ? (
          <div className="py-6 text-center">
            <p className="text-sm text-stone-500">No restaurants saved yet.</p>
            <button
              type="button"
              onClick={onOpenAddRestaurant}
              className="mt-3 inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white hover:bg-orange-700 whitespace-nowrap"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Restaurant</span>
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-stone-100">
            {restaurants.map((rest) => {
              const activeDishes = rest.items.filter((i) => i.enabled).length;
              return (
                <li
                  key={rest.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <button
                    type="button"
                    onClick={() => onSelectRestaurantForEdit(rest.id)}
                    className="min-w-0 flex-1 text-left group"
                  >
                    <p
                      className={`truncate text-sm font-medium transition-colors group-hover:text-[#EA580C] ${
                        rest.enabled
                          ? 'text-stone-900'
                          : 'text-stone-400 line-through'
                      }`}
                    >
                      {rest.name}
                    </p>
                    <p className="text-xs text-stone-500 tabular-nums">
                      {activeDishes} active {activeDishes === 1 ? 'dish' : 'dishes'}
                      {rest.items.length === 0 ? ' · Empty menu' : ''}
                    </p>
                  </button>

                  <button
                    type="button"
                    role="switch"
                    aria-checked={rest.enabled}
                    aria-label={`Toggle ${rest.name}`}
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
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {/* Compact Recent History Preview */}
      <div className="rounded-2xl border border-stone-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3 border-b border-stone-100 pb-3.5">
          <div className="flex items-center gap-2">
            <History className="h-4 w-4 text-stone-600" />
            <h2 className="text-base font-semibold text-stone-900">
              Recent Lunches
            </h2>
          </div>
          {history.length > 0 && (
            <button
              type="button"
              onClick={onJumpToHistory}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-medium text-stone-600 hover:text-stone-900 whitespace-nowrap"
            >
              <span>All ({history.length})</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {recentFour.length === 0 ? (
          <p className="py-5 text-sm text-stone-500">
            No confirmed lunches yet. Spin the wheels and confirm your first
            pick to start tracking.
          </p>
        ) : (
          <ul className="divide-y divide-stone-100">
            {recentFour.map((entry) => (
              <li key={entry.id} className="py-2.5">
                <div className="flex items-baseline justify-between gap-3">
                  <span className="truncate text-sm font-medium text-stone-900">
                    {entry.itemName}
                  </span>
                  {entry.price !== undefined && (
                    <span className="shrink-0 font-mono text-xs font-medium text-stone-700 tabular-nums">
                      ৳{entry.price}
                    </span>
                  )}
                </div>
                <div className="mt-0.5 flex items-center gap-2 text-xs text-stone-500">
                  <span className="truncate">{entry.restaurantName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="shrink-0 tabular-nums">
                    {formatShortDate(entry.dateISO)}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </aside>
  );
}
