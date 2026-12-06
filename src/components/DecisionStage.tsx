import { useMemo, useRef, useState } from 'react';
import { Check, MapPin, RotateCw, Utensils } from 'lucide-react';
import { WHEEL_PALETTE } from '../data/sampleData';
import type { FoodItem, LunchHistoryEntry, Restaurant, WheelSegment } from '../types/lunch';
import { SpinningWheel } from './SpinningWheel';

interface Props {
  foods: FoodItem[];
  restaurants: Restaurant[];
  onLogLunch: (entry: Omit<LunchHistoryEntry, 'id' | 'dateISO'>) => LunchHistoryEntry;
}

export function DecisionStage({ foods, restaurants, onLogLunch }: Props) {
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [selectedMenuItemId, setSelectedMenuItemId] = useState<string | null>(null);
  const [logged, setLogged] = useState(false);
  const submitted = useRef(false);

  const segments: WheelSegment[] = useMemo(
    () => foods.filter((food) => food.enabled).map((food, index) => ({
      id: food.id,
      label: food.name,
      weight: 1,
      color: WHEEL_PALETTE[index % WHEEL_PALETTE.length].bg,
      textColor: WHEEL_PALETTE[index % WHEEL_PALETTE.length].text,
      imageUrl: food.imageUrl,
    })),
    [foods],
  );

  const matching = selected ? restaurants.flatMap((restaurant) => restaurant.enabled
    ? restaurant.menu.filter((item) => item.canonicalFoodId === selected.id && item.available).map((item) => ({ restaurant, item }))
    : []) : [];

  const handleSelected = (segment: WheelSegment) => {
    const food = foods.find((entry) => entry.id === segment.id && entry.enabled);
    setSelected(food ?? null);
    setSelectedMenuItemId(null);
    setLogged(false);
    submitted.current = false;
  };

  const confirmLunch = () => {
    if (!selected || !selectedMenuItemId || submitted.current) return;
    const chosen = matching.find(({ item }) => item.id === selectedMenuItemId);
    if (!chosen) return;
    submitted.current = true;
    onLogLunch({
      foodId: selected.id,
      foodName: selected.name,
      menuItemId: chosen.item.id,
      menuItemName: chosen.item.actualName,
      restaurantId: chosen.restaurant.id,
      restaurantName: chosen.restaurant.name,
      priceBDT: chosen.item.priceBDT,
    });
    setLogged(true);
  };

  const resetResult = () => {
    setSelected(null);
    setSelectedMenuItemId(null);
    setLogged(false);
    submitted.current = false;
  };

  return (
    <section id="home" className="scroll-mt-20 overflow-hidden rounded-[2rem] bg-[#19140f] text-white shadow-xl">
      <div className="grid items-center gap-5 p-4 sm:p-7 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8 lg:p-8">
        <div className="order-2 flex justify-center rounded-[1.75rem] bg-[#fffaf4] p-3 text-stone-900 sm:p-5 lg:order-1">
          <SpinningWheel
            segments={segments}
            spinLabel="SPIN"
            soundEnabled={false}
            onSpinStart={resetResult}
            onSpinComplete={handleSelected}
            emptyTitle="Your wheel is waiting"
            emptyDescription="Add and activate a few dishes to start spinning."
            emptyActionLabel="Add your first dish"
            onEmptyAction={() => document.getElementById('foods')?.scrollIntoView({ behavior: 'smooth' })}
          />
        </div>

        <div className="order-1 px-2 py-2 sm:px-3 lg:order-2 lg:py-4">
          <p className="text-xs font-bold uppercase tracking-[.2em] text-orange-300">Lunch, decided</p>
          <h1 className="mt-2 text-3xl font-bold leading-tight sm:text-4xl">What sounds good today?</h1>
          <p className="mt-2 max-w-md text-sm text-stone-300">Spin your active dishes, choose where to get it, and save your lunch.</p>

          {selected ? (
            <div className="mt-5 rounded-3xl bg-white p-4 text-stone-900 sm:p-5">
              <div className="flex items-center gap-4">
                {selected.imageUrl ? <img src={selected.imageUrl} alt={selected.name} className="h-20 w-20 rounded-2xl object-cover sm:h-24 sm:w-24" /> : <div className="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-orange-700 sm:h-24 sm:w-24"><Utensils size={30} /></div>}
                <div className="min-w-0"><p className="text-[11px] font-bold uppercase tracking-widest text-orange-700">Today’s pick</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">{selected.name}</h2><p className="mt-1 text-sm text-stone-500">Choose the restaurant you want.</p></div>
              </div>
              <div className="mt-4 border-t border-stone-100 pt-3">
                <p className="mb-2 text-sm font-bold">Available at</p>
                {matching.length ? <div className="max-h-60 space-y-2 overflow-y-auto pr-1">{matching.map(({ restaurant, item }) => <button key={item.id} type="button" disabled={logged} aria-pressed={selectedMenuItemId === item.id} onClick={() => { if (logged) return; setSelectedMenuItemId(item.id); submitted.current = false; }} className={`flex w-full items-center gap-3 rounded-xl border p-2.5 text-left transition-colors disabled:cursor-default ${selectedMenuItemId === item.id ? 'border-orange-500 bg-orange-50 ring-1 ring-orange-300' : 'border-transparent bg-stone-50 hover:border-stone-200'}`}>
                  {restaurant.imageUrl ? <img src={restaurant.imageUrl} alt="" className="h-11 w-11 shrink-0 rounded-lg object-cover" /> : <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-orange-100 text-orange-700"><Utensils size={18} /></div>}
                  <span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold">{restaurant.name}</span><span className="block truncate text-xs text-stone-600">{item.actualName}{item.category ? ` · ${item.category}` : ''} · Available</span>{(restaurant.address || restaurant.location) && <span className="mt-0.5 flex items-center gap-1 truncate text-xs text-stone-500"><MapPin size={12} />{[restaurant.address, restaurant.location].filter(Boolean).join(' · ')}</span>}{restaurant.phone && <span className="block text-xs text-stone-500">{restaurant.phone}</span>}{restaurant.website && <span className="block truncate text-xs text-orange-700">{restaurant.website}</span>}{item.source && <span className="block text-[10px] text-stone-400">{item.source}</span>}{item.sourceUrl && <span className="block truncate text-[10px] text-orange-700">Menu reference: {item.sourceUrl}</span>}{item.lastVerifiedAt && <span className="block text-[10px] text-stone-400">Verified {item.lastVerifiedAt}</span>}</span>
                  {item.priceBDT !== undefined && <span className="shrink-0 text-sm font-semibold tabular-nums">৳{item.priceBDT}</span>}
                </button>)}</div> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">No active restaurant offers this dish yet. Connect one under My Restaurants, or spin again.</p>}
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <button type="button" onClick={confirmLunch} disabled={!selectedMenuItemId || logged} className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:bg-green-100 disabled:text-green-800">{logged && <Check size={17} />}{logged ? 'Lunch saved' : 'Confirm lunch'}</button>
                <button type="button" onClick={resetResult} className="inline-flex min-h-11 items-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"><RotateCw size={16} /> Spin again</button>
              </div>
            </div>
          ) : <div className="mt-5 flex flex-wrap gap-2">{foods.filter((food) => food.enabled).slice(0, 4).map((food) => <span key={food.id} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-stone-200">{food.name}</span>)}{segments.length > 4 && <span className="rounded-full border border-white/15 px-3 py-1.5 text-xs text-stone-300">+{segments.length - 4} more</span>}</div>}
        </div>
      </div>
    </section>
  );
}
