import { useMemo, useState } from 'react';
import { Check, MapPin, RotateCw, Utensils } from 'lucide-react';
import { WHEEL_PALETTE } from '../data/sampleData';
import type { FoodItem, LunchHistoryEntry, Restaurant, WheelSegment } from '../types/lunch';
import { SpinningWheel } from './SpinningWheel';

interface Props {
  foods: FoodItem[]; restaurants: Restaurant[]; onLogLunch: (entry: Omit<LunchHistoryEntry, 'id' | 'dateISO'>) => LunchHistoryEntry;
}

export function DecisionStage({ foods, restaurants, onLogLunch }: Props) {
  const [selected, setSelected] = useState<FoodItem | null>(null);
  const [logged, setLogged] = useState(false);
  const segments: WheelSegment[] = useMemo(() => foods.filter((food) => food.enabled).map((food, index) => ({
    id: food.id, label: food.name, weight: 1,
    color: WHEEL_PALETTE[index % WHEEL_PALETTE.length].bg,
    textColor: WHEEL_PALETTE[index % WHEEL_PALETTE.length].text,
  })), [foods]);
  const matching = selected ? restaurants.flatMap((restaurant) => {
    const offer = restaurant.offers.find((entry) => entry.foodId === selected.id);
    return restaurant.enabled && offer ? [{ restaurant, offer }] : [];
  }) : [];
  const handleSelected = (segment: WheelSegment) => {
    setSelected(foods.find((food) => food.id === segment.id) ?? null);
    setLogged(false);
  };
  const logChoice = () => {
    if (!selected || logged) return;
    const first = matching[0];
    onLogLunch({ restaurantId: first?.restaurant.id ?? '', restaurantName: first?.restaurant.name ?? 'No restaurant selected', itemId: selected.id, itemName: selected.name, imageUrl: selected.imageUrl, price: first?.offer.price });
    setLogged(true);
  };

  return <section id="home" className="scroll-mt-24 overflow-hidden rounded-[2rem] bg-[#19140f] text-white shadow-xl">
    <div className="grid items-center gap-6 px-5 py-8 sm:px-9 sm:py-10 lg:grid-cols-[1fr_1fr] lg:gap-10">
      <div><p className="text-sm font-bold uppercase tracking-[.2em] text-orange-300">Lunch, decided</p><h1 className="mt-3 max-w-xl text-4xl font-bold leading-tight sm:text-5xl">What sounds good today?</h1><p className="mt-3 max-w-md text-stone-300">Spin your favorite dishes and find the places that serve them.</p>
        <div className="mt-6 flex flex-wrap gap-2">{foods.filter((food) => food.enabled).slice(0, 5).map((food) => <span key={food.id} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-stone-200">{food.name}</span>)}</div>
        {selected && <div className="mt-7 rounded-3xl bg-white p-4 text-stone-900 sm:p-5">
          <div className="flex gap-4">{selected.imageUrl ? <img src={selected.imageUrl} alt={selected.name} className="h-24 w-24 rounded-2xl object-cover sm:h-28 sm:w-28" /> : <div className="flex h-24 w-24 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-orange-700 sm:h-28 sm:w-28"><Utensils size={34} /></div>}
            <div className="min-w-0 flex-1"><p className="text-xs font-bold uppercase tracking-widest text-orange-700">Today’s pick</p><h2 className="mt-1 text-2xl font-bold sm:text-3xl">{selected.name}</h2><p className="mt-1 text-sm text-stone-500">A tasty choice. Here’s where you can get it.</p></div>
          </div>
          <div className="mt-4 border-t border-stone-100 pt-3"><p className="mb-2 text-sm font-bold">Restaurants serving this dish</p>{matching.length ? <div className="space-y-2">{matching.map(({ restaurant, offer }) => <div key={restaurant.id} className="flex items-center gap-3 rounded-xl bg-stone-50 p-2.5">{restaurant.imageUrl ? <img src={restaurant.imageUrl} alt="" className="h-11 w-11 rounded-lg object-cover" /> : <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-orange-100 text-orange-700"><Utensils size={18} /></div>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-semibold">{restaurant.name}</p>{restaurant.address && <p className="flex items-center gap-1 truncate text-xs text-stone-500"><MapPin size={12} />{restaurant.address}</p>}</div>{offer.price !== undefined && <span className="text-sm font-semibold tabular-nums">৳{offer.price}</span>}</div>)}</div> : <p className="rounded-xl bg-amber-50 p-3 text-sm text-amber-900">No restaurant is connected to this dish yet. Add availability under My Restaurants, or spin again.</p>}</div>
          <div className="mt-4 flex flex-wrap gap-2"><button onClick={logChoice} disabled={logged} className="inline-flex items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white disabled:bg-green-100 disabled:text-green-800">{logged ? <Check size={17} /> : null}{logged ? 'Saved to lunch history' : 'Log this lunch'}</button><button onClick={() => { setSelected(null); setLogged(false); }} className="inline-flex items-center gap-2 rounded-xl border border-stone-200 px-4 py-2.5 text-sm font-semibold text-stone-700 hover:bg-stone-50"><RotateCw size={16} /> Spin again</button></div>
        </div>}
      </div>
      <div className="rounded-[1.75rem] bg-[#fffaf4] p-4 text-stone-900 sm:p-6"><SpinningWheel segments={segments} spinLabel={selected ? 'SPIN AGAIN' : 'SPIN'} soundEnabled={false} onSpinStart={() => { setSelected(null); setLogged(false); }} onSpinComplete={handleSelected} emptyTitle="Your wheel is waiting" emptyDescription="Add and activate a few dishes in My Foods to start spinning." emptyActionLabel="Add your first dish" onEmptyAction={() => document.getElementById('foods')?.scrollIntoView({ behavior: 'smooth' })} /></div>
    </div>
  </section>;
}
