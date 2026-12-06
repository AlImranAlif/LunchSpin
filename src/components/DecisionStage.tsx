import { useMemo, useState, type FormEvent } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  PartyPopper,
  Plus,
  RotateCw,
  Utensils,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { WHEEL_PALETTE } from '../data/sampleData';
import type {
  DecisionStage as StageType,
  LunchHistoryEntry,
  MenuItem,
  Restaurant,
  SpinPreferences,
  WheelSegment,
} from '../types/lunch';
import { playResultChime } from '../utils/sound';
import { SpinningWheel } from './SpinningWheel';

interface DecisionStageProps {
  restaurants: Restaurant[];
  activeRestaurants: Restaurant[];
  preferences: SpinPreferences;
  lastLunchEntry: LunchHistoryEntry | null;
  recentItemPickCounts: Map<string, number>;
  onUpdatePreferences: (patch: Partial<SpinPreferences>) => void;
  onLogLunchChoice: (
    entry: Omit<LunchHistoryEntry, 'id' | 'dateISO'>
  ) => LunchHistoryEntry;
  onQuickAddMenuItem: (restaurantId: string, name: string, price?: number) => void;
  onToggleMenuItemEnabled: (restaurantId: string, itemId: string) => void;
  onFocusRestaurants: () => void;
}

const CONFETTI_OFFSETS = [
  { x: -120, y: -70, rotate: -35, color: '#EA580C', size: 8 },
  { x: -85, y: -105, rotate: 20, color: '#16A34A', size: 7 },
  { x: -40, y: -90, rotate: -15, color: '#D97706', size: 9 },
  { x: 0, y: -115, rotate: 45, color: '#1D4ED8', size: 7 },
  { x: 45, y: -95, rotate: -25, color: '#BE123C', size: 8 },
  { x: 90, y: -105, rotate: 30, color: '#0F766E', size: 7 },
  { x: 125, y: -65, rotate: 15, color: '#EA580C', size: 8 },
  { x: -105, y: -30, rotate: 50, color: '#6D28D9', size: 6 },
  { x: 105, y: -25, rotate: -40, color: '#16A34A', size: 6 },
];

export function DecisionStage({
  restaurants,
  activeRestaurants,
  preferences,
  lastLunchEntry,
  recentItemPickCounts,
  onUpdatePreferences,
  onLogLunchChoice,
  onQuickAddMenuItem,
  onToggleMenuItemEnabled,
  onFocusRestaurants,
}: DecisionStageProps) {
  const [stage, setStage] = useState<StageType>('SELECT_RESTAURANT');
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<string | null>(null);
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [confirmedEntry, setConfirmedEntry] = useState<LunchHistoryEntry | null>(null);

  // Inline quick-add form for empty menu edge case
  const [quickItemName, setQuickItemName] = useState('');
  const [quickItemPrice, setQuickItemPrice] = useState('');

  const selectedRestaurant = useMemo(
    () =>
      activeRestaurants.find((r) => r.id === selectedRestaurantId) ??
      restaurants.find((r) => r.id === selectedRestaurantId) ??
      null,
    [activeRestaurants, restaurants, selectedRestaurantId]
  );

  // Total active dishes across active restaurants for metadata summary
  const totalActiveDishes = useMemo(
    () =>
      activeRestaurants.reduce(
        (sum, r) => sum + r.items.filter((item) => item.enabled).length,
        0
      ),
    [activeRestaurants]
  );

  // Stage 1 segments: strictly equal weight (1) for every active restaurant
  const restaurantSegments: WheelSegment[] = useMemo(
    () =>
      activeRestaurants.map((r, idx) => {
        const palette = WHEEL_PALETTE[idx % WHEEL_PALETTE.length];
        return {
          id: r.id,
          label: r.name,
          weight: 1,
          color: palette.bg,
          textColor: palette.text,
        };
      }),
    [activeRestaurants]
  );

  // Stage 2 active items + repeat-avoidance calculation
  const foodWheelData = useMemo(() => {
    if (!selectedRestaurant) {
      return {
        allEnabledItems: [] as MenuItem[],
        eligibleItems: [] as MenuItem[],
        segments: [] as WheelSegment[],
        excludedLastDishName: null as string | null,
        onlyLastDishRemainsNotice: false,
        reducedOddsCount: 0,
      };
    }

    const allEnabledItems = selectedRestaurant.items.filter((item) => item.enabled);
    let eligibleItems = allEnabledItems;
    let excludedLastDishName: string | null = null;
    let onlyLastDishRemainsNotice = false;

    if (preferences.excludeYesterday && lastLunchEntry) {
      const matchingLast = allEnabledItems.find(
        (item) => item.id === lastLunchEntry.itemId
      );
      if (matchingLast) {
        const remaining = allEnabledItems.filter(
          (item) => item.id !== lastLunchEntry.itemId
        );
        if (remaining.length > 0) {
          eligibleItems = remaining;
          excludedLastDishName = matchingLast.name;
        } else {
          onlyLastDishRemainsNotice = true;
        }
      }
    }

    let reducedOddsCount = 0;
    const segments: WheelSegment[] = eligibleItems.map((item, idx) => {
      const palette = WHEEL_PALETTE[(idx + 2) % WHEEL_PALETTE.length];
      const recentCount = recentItemPickCounts.get(item.id) ?? 0;
      const shouldReduce = preferences.reduceRecentOdds && recentCount > 0;
      if (shouldReduce) reducedOddsCount += 1;

      const weight = shouldReduce ? Math.max(0.25, 1 / (recentCount + 1)) : 1;

      return {
        id: item.id,
        label: item.name,
        sublabel: item.price !== undefined ? `৳${item.price}` : undefined,
        weight,
        color: palette.bg,
        textColor: palette.text,
      };
    });

    return {
      allEnabledItems,
      eligibleItems,
      segments,
      excludedLastDishName,
      onlyLastDishRemainsNotice,
      reducedOddsCount,
    };
  }, [
    selectedRestaurant,
    preferences.excludeYesterday,
    preferences.reduceRecentOdds,
    lastLunchEntry,
    recentItemPickCounts,
  ]);

  const selectedItem = useMemo(() => {
    if (!selectedRestaurant || !selectedItemId) return null;
    return selectedRestaurant.items.find((i) => i.id === selectedItemId) ?? null;
  }, [selectedRestaurant, selectedItemId]);

  const handleRestaurantSpinComplete = (segment: WheelSegment) => {
    setSelectedRestaurantId(segment.id);
    setSelectedItemId(null);
    setStage('RESTAURANT_PICKED');
  };

  const handleAcceptRestaurant = () => {
    setSelectedItemId(null);
    setStage('SELECT_FOOD');
  };

  const handleFoodSpinComplete = (segment: WheelSegment) => {
    setSelectedItemId(segment.id);
    setStage('FOOD_PICKED');
  };

  const handleConfirmLunch = () => {
    if (!selectedRestaurant || !selectedItem) return;
    const entry = onLogLunchChoice({
      restaurantId: selectedRestaurant.id,
      restaurantName: selectedRestaurant.name,
      itemId: selectedItem.id,
      itemName: selectedItem.name,
      price: selectedItem.price,
    });
    setConfirmedEntry(entry);
    setStage('CONFIRMED');
    playResultChime(preferences.soundEnabled, true);
  };

  const handleResetFlow = () => {
    setStage('SELECT_RESTAURANT');
    setSelectedRestaurantId(null);
    setSelectedItemId(null);
    setConfirmedEntry(null);
  };

  const handleQuickAddSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedRestaurant || !quickItemName.trim()) return;
    const parsedPrice = quickItemPrice.trim() ? Number(quickItemPrice) : undefined;
    onQuickAddMenuItem(selectedRestaurant.id, quickItemName, parsedPrice);
    setQuickItemName('');
    setQuickItemPrice('');
  };

  const stepNumber =
    stage === 'SELECT_RESTAURANT' || stage === 'RESTAURANT_PICKED'
      ? 1
      : stage === 'SELECT_FOOD' || stage === 'FOOD_PICKED'
        ? 2
        : 3;

  return (
    <section
      aria-labelledby="decision-greeting"
      className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-8"
    >
      {/* Greeting & Clean Metadata Header */}
      <div className="flex flex-col gap-4 border-b border-stone-200 pb-6 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1
            id="decision-greeting"
            className="text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl"
          >
            Hungry? Let&apos;s decide your lunch.
          </h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-sm text-stone-600 tabular-nums">
            <span>{activeRestaurants.length} active restaurants</span>
            <span aria-hidden="true">·</span>
            <span>{totalActiveDishes} active dishes</span>
            {lastLunchEntry && (
              <>
                <span aria-hidden="true">·</span>
                <span>
                  Last meal: {lastLunchEntry.itemName} ({lastLunchEntry.restaurantName})
                </span>
              </>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={() =>
            onUpdatePreferences({ soundEnabled: !preferences.soundEnabled })
          }
          className="inline-flex min-h-[44px] shrink-0 items-center gap-2 self-start rounded-xl border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 whitespace-nowrap"
          aria-pressed={preferences.soundEnabled}
        >
          {preferences.soundEnabled ? (
            <Volume2 className="h-4 w-4 text-stone-700" />
          ) : (
            <VolumeX className="h-4 w-4 text-stone-400" />
          )}
          <span>{preferences.soundEnabled ? 'Sound On' : 'Muted'}</span>
        </button>
      </div>

      {/* 3-Step Flow Indicator */}
      <div className="mt-5 flex flex-wrap items-center gap-2 border-b border-stone-100 pb-5 text-sm">
        <button
          type="button"
          onClick={handleResetFlow}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-1.5 font-medium transition-colors whitespace-nowrap ${
            stepNumber === 1
              ? 'bg-orange-50 text-[#EA580C]'
              : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
          }`}
        >
          <span className="tabular-nums">01.</span>
          <span>Pick Restaurant</span>
        </button>

        <span className="text-stone-300" aria-hidden="true">
          /
        </span>

        <button
          type="button"
          disabled={!selectedRestaurant}
          onClick={() => selectedRestaurant && setStage('SELECT_FOOD')}
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-1.5 font-medium transition-colors whitespace-nowrap disabled:cursor-not-allowed disabled:opacity-45 ${
            stepNumber === 2
              ? 'bg-orange-50 text-[#EA580C]'
              : 'text-stone-600 hover:bg-stone-50 hover:text-stone-900'
          }`}
        >
          <span className="tabular-nums">02.</span>
          <span>Pick Dish</span>
        </button>

        <span className="text-stone-300" aria-hidden="true">
          /
        </span>

        <div
          className={`inline-flex min-h-[40px] items-center gap-2 rounded-lg px-3 py-1.5 font-medium whitespace-nowrap ${
            stepNumber === 3 ? 'bg-green-50 text-[#16A34A]' : 'text-stone-400'
          }`}
        >
          <span className="tabular-nums">03.</span>
          <span>Confirmed</span>
        </div>
      </div>

      {/* Stage Content */}
      <div className="mt-6">
        {/* STAGE 1: RESTAURANT WHEEL */}
        {(stage === 'SELECT_RESTAURANT' || stage === 'RESTAURANT_PICKED') && (
          <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <SpinningWheel
                segments={restaurantSegments}
                spinLabel="SPIN RESTAURANT"
                soundEnabled={preferences.soundEnabled}
                onSpinStart={() => {
                  setStage('SELECT_RESTAURANT');
                }}
                onSpinComplete={handleRestaurantSpinComplete}
                emptyTitle={
                  restaurants.length === 0
                    ? 'No restaurants added yet'
                    : 'All restaurants are paused'
                }
                emptyDescription={
                  restaurants.length === 0
                    ? 'Add your favorite lunch spots in Banani to start spinning.'
                    : 'Enable at least one restaurant in the roster or manager to spin.'
                }
                emptyActionLabel={
                  restaurants.length === 0
                    ? 'Add Your First Restaurant'
                    : 'Manage Restaurants'
                }
                onEmptyAction={onFocusRestaurants}
              />
            </div>

            <div className="lg:col-span-5">
              <AnimatePresence mode="wait">
                {stage === 'RESTAURANT_PICKED' && selectedRestaurant ? (
                  <motion.div
                    key={selectedRestaurant.id}
                    initial={{ opacity: 0, y: 12, scale: 0.98 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -8 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="rounded-2xl border border-orange-200 bg-orange-50/60 p-6"
                  >
                    <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#EA580C]">
                      <PartyPopper className="h-4 w-4" />
                      <span>Selected Restaurant</span>
                    </div>

                    <h2 className="mt-2 text-2xl font-bold text-stone-900">
                      {selectedRestaurant.name}
                    </h2>

                    <p className="mt-1.5 text-sm text-stone-600 tabular-nums">
                      {
                        selectedRestaurant.items.filter((item) => item.enabled)
                          .length
                      }{' '}
                      active menu items ready for the food wheel
                    </p>

                    <div className="mt-6 flex flex-col gap-3 sm:flex-row lg:flex-col">
                      <button
                        type="button"
                        onClick={handleAcceptRestaurant}
                        className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-[#EA580C] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-orange-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-orange-600 whitespace-nowrap"
                      >
                        <Check className="h-4 w-4" />
                        <span>Use This Restaurant</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setSelectedRestaurantId(null);
                          setStage('SELECT_RESTAURANT');
                        }}
                        className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-500 whitespace-nowrap"
                      >
                        <RotateCw className="h-4 w-4" />
                        <span>Spin Again</span>
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <motion.div
                    key="stage1-guide"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="border-t border-stone-200 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"
                  >
                    <h2 className="text-lg font-semibold text-stone-900">
                      Step 1: Choose where to order
                    </h2>
                    <p className="mt-2 text-sm leading-relaxed text-stone-600">
                      Every enabled restaurant has an equal slice on the wheel.
                      Toggle spots on or off anytime in the active roster if a
                      place is closed or you are not in the mood today.
                    </p>
                    {activeRestaurants.length > 0 && (
                      <p className="mt-4 text-xs text-stone-500 tabular-nums">
                        Equal odds: {(100 / activeRestaurants.length).toFixed(1)}%
                        chance per active spot
                      </p>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </div>
        )}

        {/* STAGE 2: FOOD WHEEL */}
        {(stage === 'SELECT_FOOD' || stage === 'FOOD_PICKED') &&
          selectedRestaurant && (
            <div className="space-y-6">
              {/* Selected Restaurant Context & Repeat Controls */}
              <div className="flex flex-col gap-4 border-b border-stone-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <button
                    type="button"
                    onClick={handleResetFlow}
                    className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-stone-600 hover:text-stone-900 whitespace-nowrap"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    <span>Change Restaurant</span>
                  </button>
                  <h2 className="mt-1 text-xl font-bold text-stone-900">
                    Menu Spin: {selectedRestaurant.name}
                  </h2>
                </div>

                {/* Repeat Avoidance Controls */}
                <div className="flex flex-wrap items-center gap-4">
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-stone-700 select-none">
                    <input
                      type="checkbox"
                      checked={preferences.excludeYesterday}
                      onChange={(e) =>
                        onUpdatePreferences({
                          excludeYesterday: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-stone-300 text-[#EA580C] focus:ring-orange-600"
                    />
                    <span>Exclude last lunch</span>
                  </label>

                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2.5 text-sm text-stone-700 select-none">
                    <input
                      type="checkbox"
                      checked={preferences.reduceRecentOdds}
                      onChange={(e) =>
                        onUpdatePreferences({
                          reduceRecentOdds: e.target.checked,
                        })
                      }
                      className="h-4 w-4 rounded border-stone-300 text-[#EA580C] focus:ring-orange-600"
                    />
                    <span>Lower recent dish odds</span>
                  </label>
                </div>
              </div>

              {/* Repeat Protection Feedback Line */}
              {(foodWheelData.excludedLastDishName ||
                foodWheelData.onlyLastDishRemainsNotice ||
                foodWheelData.reducedOddsCount > 0) && (
                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-stone-600">
                  {foodWheelData.excludedLastDishName && (
                    <span>
                      Excluded last pick:{' '}
                      <strong className="font-medium text-stone-900">
                        {foodWheelData.excludedLastDishName}
                      </strong>
                    </span>
                  )}
                  {foodWheelData.onlyLastDishRemainsNotice && (
                    <span>
                      Only 1 active dish remains — keeping last pick available so
                      you can spin.
                    </span>
                  )}
                  {foodWheelData.reducedOddsCount > 0 && (
                    <span>
                      Reduced odds applied to {foodWheelData.reducedOddsCount}{' '}
                      recently ordered{' '}
                      {foodWheelData.reducedOddsCount === 1 ? 'dish' : 'dishes'}
                    </span>
                  )}
                </div>
              )}

              {/* Graceful Empty Menu Handler vs. Interactive Food Wheel */}
              {foodWheelData.segments.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-stone-50/70 p-6 sm:p-8">
                  <div className="max-w-xl">
                    <h3 className="text-lg font-semibold text-stone-900">
                      {selectedRestaurant.name} has no active menu items
                    </h3>
                    <p className="mt-1.5 text-sm text-stone-600">
                      Add a dish below or re-enable one of your saved items to
                      spin the food wheel, or go back and spin another
                      restaurant.
                    </p>

                    {/* Quick Add Dish Form */}
                    <form
                      onSubmit={handleQuickAddSubmit}
                      className="mt-5 flex flex-col gap-3 sm:flex-row"
                    >
                      <input
                        type="text"
                        value={quickItemName}
                        onChange={(e) => setQuickItemName(e.target.value)}
                        placeholder="Dish name (e.g. Chicken Biryani)"
                        required
                        className="min-h-[44px] flex-1 rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:outline-none"
                      />
                      <input
                        type="number"
                        min="0"
                        step="1"
                        value={quickItemPrice}
                        onChange={(e) => setQuickItemPrice(e.target.value)}
                        placeholder="Price (৳)"
                        className="min-h-[44px] w-full rounded-xl border border-stone-300 bg-white px-3.5 text-sm text-stone-900 placeholder:text-stone-400 focus:border-orange-500 focus:outline-none sm:w-32 tabular-nums"
                      />
                      <button
                        type="submit"
                        className="inline-flex min-h-[44px] items-center justify-center gap-1.5 rounded-xl bg-[#EA580C] px-4 text-sm font-semibold text-white transition-colors hover:bg-orange-700 whitespace-nowrap"
                      >
                        <Plus className="h-4 w-4" />
                        <span>Add Dish</span>
                      </button>
                    </form>

                    {/* Disabled items quick re-enable list */}
                    {selectedRestaurant.items.length > 0 && (
                      <div className="mt-6 border-t border-stone-200 pt-4">
                        <p className="text-xs font-medium text-stone-500">
                          Paused items at {selectedRestaurant.name} — tap to
                          enable:
                        </p>
                        <div className="mt-2.5 flex flex-wrap gap-2">
                          {selectedRestaurant.items.map((item) => (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                onToggleMenuItemEnabled(
                                  selectedRestaurant.id,
                                  item.id
                                )
                              }
                              className="inline-flex min-h-[40px] items-center gap-2 rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-orange-400 hover:text-[#EA580C] whitespace-nowrap"
                            >
                              <Plus className="h-3.5 w-3.5" />
                              <span>{item.name}</span>
                              {item.price !== undefined && (
                                <span className="text-stone-400 tabular-nums">
                                  ৳{item.price}
                                </span>
                              )}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="mt-6">
                      <button
                        type="button"
                        onClick={handleResetFlow}
                        className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50 whitespace-nowrap"
                      >
                        <ArrowLeft className="h-4 w-4" />
                        <span>Pick Another Restaurant</span>
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12">
                  <div className="lg:col-span-7">
                    <SpinningWheel
                      segments={foodWheelData.segments}
                      spinLabel="SPIN FOR DISH"
                      soundEnabled={preferences.soundEnabled}
                      onSpinStart={() => {
                        setStage('SELECT_FOOD');
                      }}
                      onSpinComplete={handleFoodSpinComplete}
                    />
                  </div>

                  <div className="lg:col-span-5">
                    <AnimatePresence mode="wait">
                      {stage === 'FOOD_PICKED' && selectedItem ? (
                        <motion.div
                          key={selectedItem.id}
                          initial={{ opacity: 0, y: 12, scale: 0.98 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8 }}
                          transition={{
                            duration: 0.22,
                            ease: [0.16, 1, 0.3, 1],
                          }}
                          className="rounded-2xl border border-orange-200 bg-orange-50/60 p-6"
                        >
                          <div className="flex items-center gap-2 text-xs font-semibold text-[#EA580C]">
                            <Utensils className="h-4 w-4" />
                            <span>{selectedRestaurant.name}</span>
                          </div>

                          <h3 className="mt-2 text-2xl font-bold text-stone-900">
                            {selectedItem.name}
                          </h3>

                          <p className="mt-1.5 text-sm text-stone-600 tabular-nums">
                            {selectedItem.price !== undefined
                              ? `Estimated price: ৳${selectedItem.price}`
                              : 'No estimated price set'}
                          </p>

                          <div className="mt-6 flex flex-col gap-3">
                            <button
                              type="button"
                              onClick={handleConfirmLunch}
                              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-xl bg-[#16A34A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-green-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600 whitespace-nowrap"
                            >
                              <CheckCircle2 className="h-4 w-4" />
                              <span>Confirm Lunch Choice</span>
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setSelectedItemId(null);
                                setStage('SELECT_FOOD');
                              }}
                              className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-stone-300 bg-white px-5 py-2.5 text-sm font-medium text-stone-700 transition-colors hover:bg-stone-50 whitespace-nowrap"
                            >
                              <RotateCw className="h-4 w-4" />
                              <span>Spin Dish Again</span>
                            </button>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div
                          key="stage2-guide"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          className="border-t border-stone-200 pt-5 lg:border-l lg:border-t-0 lg:pl-7 lg:pt-0"
                        >
                          <h3 className="text-lg font-semibold text-stone-900">
                            Step 2: Spin for your meal
                          </h3>
                          <p className="mt-2 text-sm leading-relaxed text-stone-600">
                            Loaded {foodWheelData.segments.length} active{' '}
                            {foodWheelData.segments.length === 1
                              ? 'dish'
                              : 'dishes'}{' '}
                            from {selectedRestaurant.name}. Spin the wheel to
                            lock in what to order.
                          </p>
                          <ul className="mt-4 space-y-1.5 text-xs text-stone-600 tabular-nums">
                            {foodWheelData.eligibleItems.slice(0, 6).map((item) => (
                              <li
                                key={item.id}
                                className="flex items-center justify-between gap-2 border-b border-stone-100 py-1.5"
                              >
                                <span className="truncate font-medium text-stone-800">
                                  {item.name}
                                </span>
                                <span className="shrink-0 text-stone-500">
                                  {item.price !== undefined
                                    ? `৳${item.price}`
                                    : '—'}
                                </span>
                              </li>
                            ))}
                            {foodWheelData.eligibleItems.length > 6 && (
                              <li className="pt-1 text-stone-400">
                                +{foodWheelData.eligibleItems.length - 6} more on
                                the wheel
                              </li>
                            )}
                          </ul>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              )}
            </div>
          )}

        {/* STAGE 3: CONFIRMED CELEBRATION */}
        {stage === 'CONFIRMED' && confirmedEntry && (
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="relative overflow-hidden rounded-2xl border border-green-200 bg-green-50/50 px-6 py-10 text-center sm:px-10 sm:py-14"
          >
            {/* Lightweight Confetti Particles (transform + opacity only) */}
            <div
              className="pointer-events-none absolute left-1/2 top-1/2"
              aria-hidden="true"
            >
              {CONFETTI_OFFSETS.map((dot, idx) => (
                <motion.span
                  key={idx}
                  initial={{ x: 0, y: 0, opacity: 1, scale: 0.4, rotate: 0 }}
                  animate={{
                    x: dot.x,
                    y: dot.y,
                    opacity: 0,
                    scale: 1.15,
                    rotate: dot.rotate,
                  }}
                  transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
                  style={{
                    width: dot.size,
                    height: dot.size,
                    backgroundColor: dot.color,
                  }}
                  className="absolute rounded-xs"
                />
              ))}
            </div>

            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-[#16A34A] text-white">
              <CheckCircle2 className="h-7 w-7" />
            </div>

            <h2 className="mt-5 text-2xl font-bold tracking-tight text-stone-900 sm:text-3xl">
              Today&apos;s Lunch Decision Is Made!
            </h2>

            <p className="mt-2 text-sm text-stone-600">
              Logged to your lunch history. Enjoy your break!
            </p>

            <div className="mx-auto mt-7 max-w-md rounded-xl border border-stone-200 bg-white px-6 py-5 text-left">
              <div className="flex items-baseline justify-between gap-4 border-b border-stone-100 pb-3">
                <span className="text-xs font-medium text-stone-500">
                  Restaurant
                </span>
                <span className="text-base font-semibold text-stone-900">
                  {confirmedEntry.restaurantName}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 border-b border-stone-100 py-3">
                <span className="text-xs font-medium text-stone-500">
                  Selected Dish
                </span>
                <span className="text-base font-bold text-[#EA580C]">
                  {confirmedEntry.itemName}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4 pt-3">
                <span className="text-xs font-medium text-stone-500">
                  Estimated Price
                </span>
                <span className="font-mono text-sm font-semibold text-stone-800 tabular-nums">
                  {confirmedEntry.price !== undefined
                    ? `৳${confirmedEntry.price}`
                    : 'Not specified'}
                </span>
              </div>
            </div>

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetFlow}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-[#1C1917] px-6 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-stone-800 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-stone-900 whitespace-nowrap"
              >
                <RotateCw className="h-4 w-4" />
                <span>Start New Decision</span>
              </button>
            </div>
          </motion.div>
        )}
      </div>
    </section>
  );
}
