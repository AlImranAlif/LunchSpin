import { useMemo, useState } from 'react';
import { Search, Trash2 } from 'lucide-react';
import type { LunchHistoryEntry } from '../types/lunch';

interface LunchHistoryPanelProps {
  history: LunchHistoryEntry[];
  onDeleteEntry: (id: string) => void;
  onClearHistory: () => void;
}

function formatHistoryDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  });
}

export function LunchHistoryPanel({
  history,
  onDeleteEntry,
  onClearHistory,
}: LunchHistoryPanelProps) {
  const [query, setQuery] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return history;
    return history.filter(
      (entry) =>
        entry.restaurantName.toLowerCase().includes(q) ||
        entry.foodName.toLowerCase().includes(q) ||
        entry.menuItemName.toLowerCase().includes(q)
    );
  }, [history, query]);

  const summary = useMemo(() => {
    if (history.length === 0) return null;

    const restCounts = new Map<string, number>();
    let pricedTotal = 0;
    let pricedCount = 0;

    history.forEach((entry) => {
      restCounts.set(
        entry.restaurantName,
        (restCounts.get(entry.restaurantName) ?? 0) + 1
      );
      if (typeof entry.priceBDT === 'number') {
        pricedTotal += entry.priceBDT;
        pricedCount += 1;
      }
    });

    let topSpot = '';
    let topCount = 0;
    restCounts.forEach((count, name) => {
      if (count > topCount) {
        topCount = count;
        topSpot = name;
      }
    });

    const avgPrice =
      pricedCount > 0 ? Math.round(pricedTotal / pricedCount) : null;

    return {
      total: history.length,
      topSpot,
      avgPrice,
    };
  }, [history]);

  return (
    <section
      id="history"
      aria-labelledby="history-heading"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2
            id="history-heading"
            className="text-xl font-bold text-stone-900 sm:text-2xl"
          >
            Lunch History
          </h2>
          {summary ? (
            <p className="mt-1 text-sm text-stone-600 tabular-nums">
              {summary.total} {summary.total === 1 ? 'lunch' : 'lunches'} logged
              {summary.topSpot ? ` · Top spot: ${summary.topSpot}` : ''}
              {summary.avgPrice !== null ? ` · Avg spend: ৳${summary.avgPrice}` : ''}
            </p>
          ) : (
            <p className="mt-1 text-sm text-stone-600">
              Your confirmed lunches are saved here to help avoid repeating
              confirmed dishes and restaurant menu items.
            </p>
          )}
        </div>

        {history.length > 0 && (
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Filter history..."
                aria-label="Filter lunch history"
                className="min-h-[40px] w-48 rounded-xl border border-stone-300 bg-stone-50/50 pl-9 pr-3 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:bg-white focus:outline-none"
              />
            </div>

            {confirmClear ? (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    onClearHistory();
                    setConfirmClear(false);
                  }}
                  className="inline-flex min-h-[40px] items-center rounded-xl bg-[#DC2626] px-3.5 text-xs font-semibold text-white hover:bg-red-700 whitespace-nowrap"
                >
                  Confirm Clear All
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="inline-flex min-h-[40px] items-center rounded-xl border border-stone-300 px-3 text-xs font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-50 whitespace-nowrap"
              >
                <Trash2 className="h-3.5 w-3.5 text-stone-500" />
                <span>Clear History</span>
              </button>
            )}
          </div>
        )}
      </div>

      {history.length === 0 ? (
        <div className="py-10 text-center">
          <p className="text-sm font-medium text-stone-700">
            No lunch history recorded yet.
          </p>
          <p className="mt-1 text-xs text-stone-500">
            Spin a dish, choose a verified restaurant menu item, then confirm to save lunch here.
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="py-8 text-center text-sm text-stone-500">
          No lunch entries match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[540px] text-left text-sm">
            <thead>
              <tr className="border-b border-stone-200 text-xs font-medium text-stone-500">
                <th className="py-3 pr-4">Date</th>
                <th className="py-3 pr-4">Restaurant</th>
                <th className="py-3 pr-4">Wheel food</th>
                <th className="py-3 pr-4">Menu item</th>
                <th className="py-3 pr-4 text-right">Price (BDT)</th>
                <th className="py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-stone-100">
              {filtered.map((entry) => (
                <tr key={entry.id} className="hover:bg-stone-50/70">
                  <td className="py-3 pr-4 text-xs text-stone-500 tabular-nums whitespace-nowrap">
                    {formatHistoryDate(entry.dateISO)}
                  </td>
                  <td className="py-3 pr-4 font-medium text-stone-900">
                    {entry.restaurantName}
                  </td>
                  <td className="py-3 pr-4 text-stone-700">{entry.foodName}</td>
                  <td className="py-3 pr-4 text-stone-700">{entry.menuItemName}</td>
                  <td className="py-3 pr-4 text-right font-mono text-xs text-stone-700 tabular-nums whitespace-nowrap">
                    {entry.priceBDT !== undefined ? `৳${entry.priceBDT}` : '—'}
                  </td>
                  <td className="py-3 text-right">
                    <button
                      type="button"
                      onClick={() => onDeleteEntry(entry.id)}
                      aria-label={`Remove ${entry.foodName} from history`}
                      className="inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg text-stone-400 transition-colors hover:bg-red-50 hover:text-[#DC2626]"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
