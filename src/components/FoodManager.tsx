import { useState, type FormEvent } from 'react';
import { ImagePlus, Pencil, Plus, Trash2, Utensils } from 'lucide-react';
import type { FoodItem } from '../types/lunch';

interface Props { foods: FoodItem[]; onAdd: (name: string, image?: string) => void; onUpdate: (id: string, name: string, image?: string) => void; onDelete: (id: string) => void; onToggle: (id: string) => void }

export function FoodManager({ foods, onAdd, onUpdate, onDelete, onToggle }: Props) {
  const [name, setName] = useState(''); const [image, setImage] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); onAdd(name, image); setName(''); setImage(''); };
  return <section id="foods" className="scroll-mt-24 space-y-5">
    <div><p className="text-sm font-semibold uppercase tracking-[.16em] text-orange-700">Build your wheel</p><h2 className="mt-1 text-3xl font-bold">My foods <span className="text-lg font-medium text-stone-400">{foods.length}</span></h2><p className="mt-1 text-stone-600">Active dishes appear automatically on the wheel.</p></div>
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-[1fr_1fr_auto]">
      <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Dish name, e.g. Chicken Burger" aria-label="Food name" className="rounded-xl border border-stone-200 px-4 py-3" />
      <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Food image URL (optional)" aria-label="Food image URL" className="rounded-xl border border-stone-200 px-4 py-3" />
      <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-5 py-3 font-semibold text-white hover:bg-orange-700"><Plus size={18} /> Add dish</button>
    </form>
    {foods.length ? <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{foods.map((food) => <article key={food.id} className={`flex items-center gap-3 rounded-2xl border bg-white p-3 ${food.enabled ? 'border-stone-200' : 'border-stone-100 opacity-60'}`}>
      {food.imageUrl ? <img src={food.imageUrl} alt="" className="h-16 w-16 rounded-xl object-cover" /> : <div className="flex h-16 w-16 items-center justify-center rounded-xl bg-amber-50 text-orange-700"><Utensils size={24} /></div>}
      <div className="min-w-0 flex-1"><h3 className="truncate font-semibold">{food.name}</h3><button onClick={() => onToggle(food.id)} className="mt-1 text-xs font-semibold text-orange-700">{food.enabled ? 'On the wheel · Deactivate' : 'Inactive · Activate'}</button></div>
      <div className="flex"><button onClick={() => { const next = window.prompt('Dish name', food.name); if (next) onUpdate(food.id, next, window.prompt('Image URL (leave blank for placeholder)', food.imageUrl ?? '') ?? food.imageUrl); }} aria-label={`Edit ${food.name}`} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><Pencil size={16} /></button><button onClick={() => onDelete(food.id)} aria-label={`Delete ${food.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={16} /></button></div>
    </article>)}</div> : <div className="rounded-2xl border border-dashed border-stone-300 bg-white px-6 py-10 text-center"><ImagePlus className="mx-auto text-orange-600" /><h3 className="mt-3 font-semibold">Your food wheel is ready for its first dish</h3><p className="mt-1 text-sm text-stone-500">Add a few favorites and they’ll show up on the wheel.</p></div>}
  </section>;
}
