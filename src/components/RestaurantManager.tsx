import { useState, type FormEvent } from 'react';
import { MapPin, Pencil, Plus, Store, Trash2 } from 'lucide-react';
import type { FoodItem, Restaurant } from '../types/lunch';

interface Props {
  foods: FoodItem[]; restaurants: Restaurant[];
  onAdd: (name: string, address?: string, imageUrl?: string) => void;
  onUpdate: (id: string, name: string, address?: string, imageUrl?: string) => void;
  onDelete: (id: string) => void; onToggle: (id: string) => void;
  onSetOffer: (restaurantId: string, foodId: string, enabled: boolean, price?: number) => void;
}

export function RestaurantManager({ foods, restaurants, onAdd, onUpdate, onDelete, onToggle, onSetOffer }: Props) {
  const [name, setName] = useState(''); const [address, setAddress] = useState(''); const [image, setImage] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); onAdd(name, address, image); setName(''); setAddress(''); setImage(''); };
  return <section id="restaurants" className="scroll-mt-24 space-y-5">
    <div><p className="text-sm font-semibold uppercase tracking-[.16em] text-orange-700">Your places</p><h2 className="mt-1 text-3xl font-bold">My restaurants</h2><p className="mt-1 text-stone-600">Connect each place to the dishes it serves.</p></div>
    <form onSubmit={submit} className="grid gap-3 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
      <input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Restaurant name" aria-label="Restaurant name" className="rounded-xl border border-stone-200 px-4 py-3" />
      <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address or area" aria-label="Restaurant address" className="rounded-xl border border-stone-200 px-4 py-3" />
      <input value={image} onChange={(e) => setImage(e.target.value)} placeholder="Image URL (optional)" aria-label="Restaurant image URL" className="rounded-xl border border-stone-200 px-4 py-3" />
      <button className="inline-flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 font-semibold text-white hover:bg-orange-700"><Plus size={18} /> Add restaurant</button>
    </form>
    <div className="grid gap-4 lg:grid-cols-2">{restaurants.map((restaurant) => <article key={restaurant.id} className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {restaurant.imageUrl ? <img src={restaurant.imageUrl} alt="" className="h-36 w-full object-cover" /> : <div className="flex h-28 items-center justify-center bg-amber-50 text-orange-700"><Store size={34} /></div>}
      <div className="p-5"><div className="flex items-start justify-between gap-3"><div><h3 className="text-xl font-bold">{restaurant.name}</h3>{restaurant.address && <p className="mt-1 flex items-center gap-1 text-sm text-stone-500"><MapPin size={14} />{restaurant.address}</p>}</div><div className="flex gap-2"><button onClick={() => { const next = window.prompt('Restaurant name', restaurant.name); if (!next) return; const nextAddress = window.prompt('Address or area', restaurant.address ?? ''); if (nextAddress === null) return; const nextImage = window.prompt('Image URL', restaurant.imageUrl ?? ''); if (nextImage !== null) onUpdate(restaurant.id, next, nextAddress, nextImage); }} aria-label={`Edit ${restaurant.name}`} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><Pencil size={17} /></button><button onClick={() => onDelete(restaurant.id)} aria-label={`Delete ${restaurant.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button></div></div>
        <button onClick={() => onToggle(restaurant.id)} className={`mt-3 rounded-full px-3 py-1 text-xs font-semibold ${restaurant.enabled ? 'bg-green-100 text-green-800' : 'bg-stone-100 text-stone-600'}`}>{restaurant.enabled ? 'Active' : 'Paused'}</button>
        <div className="mt-4 border-t border-stone-100 pt-4"><p className="mb-3 text-sm font-semibold">Dishes and prices</p>{foods.length === 0 ? <p className="text-sm text-stone-500">Add dishes first to connect them.</p> : <div className="space-y-2">{foods.map((food) => { const offer = restaurant.offers.find((entry) => entry.foodId === food.id); return <label key={food.id} className="flex items-center gap-3 text-sm"><input type="checkbox" checked={!!offer} onChange={(e) => onSetOffer(restaurant.id, food.id, e.target.checked, offer?.price)} className="h-4 w-4 accent-orange-600" /><span className="flex-1">{food.name}</span>{!!offer && <input aria-label={`${food.name} price at ${restaurant.name}`} type="number" min="0" value={offer.price ?? ''} onChange={(e) => onSetOffer(restaurant.id, food.id, true, e.target.value === '' ? undefined : Number(e.target.value))} placeholder="Price" className="w-24 rounded-lg border border-stone-200 px-2 py-1.5 text-right" />}</label>; })}</div>}</div>
      </div>
    </article>)}</div>
    {restaurants.length === 0 && <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">Add a restaurant to see where your favorite dishes are served.</div>}
  </section>;
}
