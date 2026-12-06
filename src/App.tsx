/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useState } from 'react';
import { Plus } from 'lucide-react';
import { DecisionStage } from './components/DecisionStage';
import { LunchHistoryPanel } from './components/LunchHistoryPanel';
import { QuickRosterPanel } from './components/QuickRosterPanel';
import { RestaurantManager } from './components/RestaurantManager';
import { useLunchSpinStore } from './hooks/useLunchSpinStore';

export default function App() {
  const {
    restaurants,
    activeRestaurants,
    history,
    preferences,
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
  } = useLunchSpinStore();

  const [focusedRestaurantId, setFocusedRestaurantId] = useState<string | null>(
    null
  );
  const [shouldFocusAddInput, setShouldFocusAddInput] = useState(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleOpenAddRestaurant = () => {
    setShouldFocusAddInput(true);
    scrollToSection('restaurants');
  };

  const handleSelectRestaurantForEdit = (id: string) => {
    setFocusedRestaurantId(id);
    scrollToSection('restaurants');
  };

  const handleClearFocusTriggers = useCallback(() => {
    setFocusedRestaurantId(null);
    setShouldFocusAddInput(false);
  }, []);

  return (
    <div className="min-h-screen bg-[#FAF9F7] text-[#1C1917]">
      {/* Top Navigation Bar — strict 3-zone contract */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur-sm">
        <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
          <a
            href="#spin-stage"
            className="font-display text-xl font-bold tracking-tight text-stone-900 whitespace-nowrap shrink-0"
          >
            LunchSpin
          </a>

          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium text-stone-600"
          >
            <a
              href="#spin-stage"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Spin Wheel
            </a>
            <a
              href="#restaurants"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              Restaurants
            </a>
            <a
              href="#history"
              className="hover:text-stone-900 hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
            >
              History
            </a>
          </nav>

          <div className="flex items-center shrink-0">
            <button
              type="button"
              onClick={handleOpenAddRestaurant}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-[#EA580C] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 whitespace-nowrap shrink-0"
            >
              <Plus className="h-3.5 w-3.5" />
              <span>Add Restaurant</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Dashboard Workspace */}
      <main className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {/* Compact Mobile Quick Jump Bar */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 md:hidden">
          <a
            href="#spin-stage"
            className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-200 bg-white px-3.5 text-xs font-medium text-stone-800 whitespace-nowrap shrink-0"
          >
            Spin Wheel
          </a>
          <a
            href="#restaurants"
            className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-200 bg-white px-3.5 text-xs font-medium text-stone-800 whitespace-nowrap shrink-0"
          >
            Restaurants ({restaurants.length})
          </a>
          <a
            href="#history"
            className="inline-flex min-h-[40px] items-center rounded-lg border border-stone-200 bg-white px-3.5 text-xs font-medium text-stone-800 whitespace-nowrap shrink-0"
          >
            History ({history.length})
          </a>
        </div>

        {/* Hero Decision Stage + Quick Roster */}
        <div
          id="spin-stage"
          className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-start"
        >
          <div className="lg:col-span-8">
            <DecisionStage
              restaurants={restaurants}
              activeRestaurants={activeRestaurants}
              preferences={preferences}
              lastLunchEntry={lastLunchEntry}
              recentItemPickCounts={recentItemPickCounts}
              onUpdatePreferences={updatePreferences}
              onLogLunchChoice={logLunchChoice}
              onQuickAddMenuItem={addMenuItem}
              onToggleMenuItemEnabled={toggleMenuItemEnabled}
              onFocusRestaurants={handleOpenAddRestaurant}
            />
          </div>

          <div className="lg:col-span-4">
            <QuickRosterPanel
              restaurants={restaurants}
              history={history}
              onToggleRestaurantEnabled={toggleRestaurantEnabled}
              onSelectRestaurantForEdit={handleSelectRestaurantForEdit}
              onOpenAddRestaurant={handleOpenAddRestaurant}
              onJumpToHistory={() => scrollToSection('history')}
            />
          </div>
        </div>

        {/* Full Restaurant & Menu Manager */}
        <RestaurantManager
          restaurants={restaurants}
          hasSampleRestaurants={hasSampleRestaurants}
          lastLunchEntry={lastLunchEntry}
          focusedRestaurantId={focusedRestaurantId}
          shouldFocusAddInput={shouldFocusAddInput}
          onClearFocusTriggers={handleClearFocusTriggers}
          onAddRestaurant={addRestaurant}
          onUpdateRestaurant={updateRestaurant}
          onDeleteRestaurant={deleteRestaurant}
          onToggleRestaurantEnabled={toggleRestaurantEnabled}
          onAddMenuItem={addMenuItem}
          onUpdateMenuItem={updateMenuItem}
          onDeleteMenuItem={deleteMenuItem}
          onToggleMenuItemEnabled={toggleMenuItemEnabled}
          onClearSamples={clearSampleRestaurants}
          onRestoreSamples={restoreSampleRestaurants}
        />

        {/* Full Lunch History */}
        <LunchHistoryPanel
          history={history}
          onDeleteEntry={deleteHistoryEntry}
          onClearHistory={clearHistory}
        />
      </main>

      <footer className="mx-auto max-w-7xl border-t border-stone-200 px-4 py-6 text-xs text-stone-500 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <span>
            LunchSpin · Built for fast midday decisions in Banani, Dhaka
          </span>
          <span>
            All restaurants, menus, and lunch history are saved locally in your
            browser.
          </span>
        </div>
      </footer>
    </div>
  );
}
