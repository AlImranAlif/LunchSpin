import { useLunchSpinStore } from './hooks/useLunchSpinStore';
import { DecisionStage } from './components/DecisionStage';
import { FoodManager } from './components/FoodManager';
import { RestaurantManager } from './components/RestaurantManager';
import { LunchHistoryPanel } from './components/LunchHistoryPanel';

export default function App() {
  const store = useLunchSpinStore();
  const links = [
    ['home', 'Home / Spin'], ['foods', 'My Foods'], ['restaurants', 'My Restaurants'], ['history', 'Lunch History'],
  ];
  return <div className="min-h-screen bg-[#faf8f5] text-stone-900">
    <header className="sticky top-0 z-30 border-b border-stone-200/80 bg-[#faf8f5]/90 backdrop-blur-xl"><div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
      <a href="#home" className="text-xl font-black tracking-tight">Lunch<span className="text-orange-600">Spin</span></a>
      <nav aria-label="Main navigation" className="flex gap-1 overflow-x-auto">{links.map(([href, label]) => <a key={href} href={`#${href}`} className="whitespace-nowrap rounded-full px-3 py-2 text-xs font-semibold text-stone-600 hover:bg-white hover:text-orange-700 sm:px-4 sm:text-sm">{label}</a>)}</nav>
    </div></header>
    <main className="mx-auto max-w-7xl space-y-8 px-4 py-4 sm:px-6 sm:py-6">
      <DecisionStage foods={store.foods} restaurants={store.restaurants} onLogLunch={store.logLunchChoice} />
      <FoodManager foods={store.foods} onAdd={store.addFood} onUpdate={store.updateFood} onDelete={store.deleteFood} onToggle={store.toggleFood} />
      <RestaurantManager
        foods={store.foods}
        restaurants={store.restaurants}
        onAdd={store.addRestaurant}
        onUpdate={store.updateRestaurant}
        onDelete={store.deleteRestaurant}
        onToggle={store.toggleRestaurant}
        onAddMenuItem={store.addMenuItem}
        onUpdateMenuItem={store.updateMenuItem}
        onDeleteMenuItem={store.deleteMenuItem}
      />
      <LunchHistoryPanel history={store.history} onDeleteEntry={store.deleteHistoryEntry} onClearHistory={store.clearHistory} />
    </main>
    <footer className="mx-auto max-w-7xl border-t border-stone-200 px-4 py-6 text-center text-xs text-stone-500 sm:px-6">Your dishes, restaurants, and lunch history stay saved in this browser.</footer>
  </div>;
}
