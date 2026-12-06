import { useState, type FormEvent } from 'react';
import { ExternalLink, MapPin, Pencil, Plus, Store, Trash2 } from 'lucide-react';
import type { FoodItem, Restaurant, RestaurantMenuItem } from '../types/lunch';

type RestaurantFields = Omit<Restaurant, 'id' | 'menu'>;
interface Props {
  foods: FoodItem[];
  restaurants: Restaurant[];
  onAdd: (restaurant: RestaurantFields) => void;
  onUpdate: (id: string, restaurant: RestaurantFields) => void;
  onDelete: (id: string) => void;
  onToggle: (id: string) => void;
  onAddMenuItem: (restaurantId: string, item: Omit<RestaurantMenuItem, 'id'>) => void;
  onUpdateMenuItem: (restaurantId: string, itemId: string, item: Omit<RestaurantMenuItem, 'id'>) => void;
  onDeleteMenuItem: (restaurantId: string, itemId: string) => void;
}

const field = 'w-full rounded-xl border border-stone-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100';
function MenuForm({ foods, initial, onSave, onCancel }: { foods: FoodItem[]; initial?: RestaurantMenuItem; onSave: (item: Omit<RestaurantMenuItem, 'id'>) => void; onCancel?: () => void }) {
  const [actualName, setActualName] = useState(initial?.actualName ?? '');
  const [canonicalFoodId, setCanonicalFoodId] = useState(initial?.canonicalFoodId ?? '');
  const [category, setCategory] = useState(initial?.category ?? '');
  const [price, setPrice] = useState(initial?.priceBDT === undefined ? '' : String(initial.priceBDT));
  const [available, setAvailable] = useState(initial?.available ?? true);
  const [source, setSource] = useState(initial?.source ?? '');
  const [sourceUrl, setSourceUrl] = useState(initial?.sourceUrl ?? '');
  const [verified, setVerified] = useState(initial?.lastVerifiedAt ?? '');
  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!actualName.trim() || !verified || (!source.trim() && !sourceUrl.trim())) return;
    const numericPrice = price.trim() ? Number(price) : undefined;
    onSave({ actualName: actualName.trim(), canonicalFoodId: canonicalFoodId || undefined, category: category.trim() || undefined, priceBDT: numericPrice !== undefined && Number.isFinite(numericPrice) && numericPrice >= 0 ? Math.round(numericPrice) : undefined, available, source: source.trim() || undefined, sourceUrl: sourceUrl.trim() || undefined, lastVerifiedAt: verified });
  };
  return <form onSubmit={submit} className="grid gap-2 rounded-xl bg-stone-50 p-3 sm:grid-cols-2">
    <input className={field} value={actualName} onChange={(e) => setActualName(e.target.value)} placeholder="Actual menu item name *" aria-label="Actual menu item name" required />
    <select className={field} value={canonicalFoodId} onChange={(e) => setCanonicalFoodId(e.target.value)} aria-label="Match to wheel food">
      <option value="">No wheel food match</option>{foods.map((food) => <option key={food.id} value={food.id}>{food.name}</option>)}
    </select>
    <input className={field} value={category} onChange={(e) => setCategory(e.target.value)} placeholder="Category" aria-label="Menu category" />
    <input className={field} type="number" min="0" step="1" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="Price in BDT" aria-label="Price in BDT" />
    <input className={field} value={source} onChange={(e) => setSource(e.target.value)} placeholder="Source / verification note" aria-label="Menu source" required={!sourceUrl.trim()} />
    <input className={field} type="url" value={sourceUrl} onChange={(e) => setSourceUrl(e.target.value)} placeholder="Reference URL" aria-label="Menu reference URL" required={!source.trim()} />
    <label className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"><input type="checkbox" checked={available} onChange={(e) => setAvailable(e.target.checked)} className="accent-orange-600" />Available now</label>
    <label className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-2 text-sm"><span className="shrink-0 text-stone-500">Verified *</span><input className="min-w-0 flex-1 outline-none" type="date" value={verified} onChange={(e) => setVerified(e.target.value)} required /></label>
    <div className="flex gap-2 sm:col-span-2"><button className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-orange-600 px-4 text-sm font-semibold text-white hover:bg-orange-700"><Plus size={16} />Save menu item</button>{onCancel && <button type="button" onClick={onCancel} className="rounded-lg px-4 text-sm font-semibold text-stone-600 hover:bg-stone-200">Cancel</button>}</div>
  </form>;
}

function RestaurantCard({ restaurant, foods, onUpdate, onDelete, onToggle, onAddMenuItem, onUpdateMenuItem, onDeleteMenuItem }: Omit<Props, 'restaurants' | 'onAdd'> & { restaurant: Restaurant }) {
  const [editingDetails, setEditingDetails] = useState(false);
  const [editingMenuId, setEditingMenuId] = useState<string | null>(null);
  const [name, setName] = useState(restaurant.name);
  const [address, setAddress] = useState(restaurant.address ?? '');
  const [location, setLocation] = useState(restaurant.location ?? '');
  const [phone, setPhone] = useState(restaurant.phone ?? '');
  const [website, setWebsite] = useState(restaurant.website ?? '');
  const [imageUrl, setImageUrl] = useState(restaurant.imageUrl ?? '');
  const saveDetails = (event: FormEvent) => {
    event.preventDefault();
    if (!name.trim()) return;
    onUpdate(restaurant.id, { name: name.trim(), address: address.trim() || undefined, location: location.trim() || undefined, phone: phone.trim() || undefined, website: website.trim() || undefined, imageUrl: imageUrl.trim() || undefined, enabled: restaurant.enabled, latitude: restaurant.latitude, longitude: restaurant.longitude, googlePlaceId: restaurant.googlePlaceId });
    setEditingDetails(false);
  };
  return <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
    {restaurant.imageUrl ? <img src={restaurant.imageUrl} alt="" className="h-36 w-full object-cover" /> : <div className="flex h-24 items-center justify-center bg-amber-50 text-orange-700"><Store size={32} /></div>}
    <div className="space-y-4 p-4 sm:p-5">
      <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h3 className="text-xl font-bold">{restaurant.name}</h3>{restaurant.address && <p className="mt-1 text-sm text-stone-600">{restaurant.address}</p>}{restaurant.location && <p className="mt-1 flex items-center gap-1 text-xs text-stone-500"><MapPin size={13} />{restaurant.location}</p>}{restaurant.phone && <a className="mt-1 block text-sm text-stone-600" href={`tel:${restaurant.phone}`}>{restaurant.phone}</a>}{restaurant.website && <a className="mt-1 inline-flex items-center gap-1 text-sm text-orange-700" href={restaurant.website} target="_blank" rel="noreferrer">Website <ExternalLink size={13} /></a>}</div><div className="flex shrink-0 gap-1"><button type="button" onClick={() => setEditingDetails(!editingDetails)} aria-label={`Edit ${restaurant.name}`} className="rounded-lg p-2 text-stone-500 hover:bg-stone-100"><Pencil size={17} /></button><button type="button" onClick={() => onDelete(restaurant.id)} aria-label={`Delete ${restaurant.name}`} className="rounded-lg p-2 text-red-600 hover:bg-red-50"><Trash2 size={17} /></button></div></div>
      {editingDetails && <form onSubmit={saveDetails} className="grid gap-2 sm:grid-cols-2"><input className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Restaurant name" required /><input className={field} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" /><input className={field} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Area / location" /><input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" /><input className={field} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website URL" /><input className={field} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Restaurant image URL" /><button className="rounded-lg bg-stone-900 px-4 py-2 text-sm font-semibold text-white">Save restaurant details</button><button type="button" onClick={() => setEditingDetails(false)} className="rounded-lg px-4 py-2 text-sm text-stone-600">Cancel</button></form>}
      <button type="button" onClick={() => onToggle(restaurant.id)} className={`rounded-full px-3 py-1 text-xs font-semibold ${restaurant.enabled ? 'bg-green-100 text-green-800' : 'bg-stone-100 text-stone-600'}`}>{restaurant.enabled ? 'Active restaurant' : 'Inactive restaurant'}</button>
      <div className="border-t border-stone-100 pt-4"><div className="mb-3 flex items-center justify-between"><h4 className="font-semibold">Verified menu</h4><span className="text-xs text-stone-500">{restaurant.menu.length} entries</span></div>
        {restaurant.menu.map((item) => { const match = foods.find((food) => food.id === item.canonicalFoodId); return <div key={item.id} className="mb-2 rounded-xl border border-stone-100 p-3">{editingMenuId === item.id ? <MenuForm foods={foods} initial={item} onSave={(patch) => { onUpdateMenuItem(restaurant.id, item.id, patch); setEditingMenuId(null); }} onCancel={() => setEditingMenuId(null)} /> : <div className="flex items-start gap-2"><div className="min-w-0 flex-1"><p className="font-semibold">{item.actualName}<span className={`ml-2 inline-block rounded-full px-2 py-0.5 align-middle text-[10px] ${item.available ? 'bg-green-50 text-green-700' : 'bg-stone-100 text-stone-500'}`}>{item.available ? 'Available' : 'Unavailable'}</span></p><p className="mt-1 text-xs text-stone-500">Wheel match: {match?.name ?? 'None'}{item.category ? ` · ${item.category}` : ''}{item.priceBDT !== undefined ? ` · ৳${item.priceBDT}` : ''}</p><p className="mt-1 text-xs text-stone-400">Verified: {item.lastVerifiedAt || 'Date not recorded'}{item.source ? ` · ${item.source}` : ''}{item.sourceUrl ? <a className="ml-1 text-orange-700" href={item.sourceUrl} target="_blank" rel="noreferrer">Reference</a> : null}</p></div><button type="button" onClick={() => setEditingMenuId(item.id)} aria-label={`Edit ${item.actualName}`} className="rounded-lg p-1.5 text-stone-500 hover:bg-stone-100"><Pencil size={15} /></button><button type="button" onClick={() => onDeleteMenuItem(restaurant.id, item.id)} aria-label={`Delete ${item.actualName}`} className="rounded-lg p-1.5 text-red-600 hover:bg-red-50"><Trash2 size={15} /></button></div>}</div>; })}
        <details className="mt-3"><summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-lg bg-orange-50 px-3 py-2 text-sm font-semibold text-orange-800"><Plus size={16} />Add verified menu item</summary><div className="mt-3"><MenuForm foods={foods} onSave={(entry) => onAddMenuItem(restaurant.id, entry)} /></div></details>
      </div>
    </div>
  </article>;
}

export function RestaurantManager({ foods, restaurants, onAdd, onUpdate, onDelete, onToggle, onAddMenuItem, onUpdateMenuItem, onDeleteMenuItem }: Props) {
  const [name, setName] = useState(''); const [address, setAddress] = useState(''); const [location, setLocation] = useState(''); const [phone, setPhone] = useState(''); const [website, setWebsite] = useState(''); const [imageUrl, setImageUrl] = useState('');
  const submit = (event: FormEvent) => { event.preventDefault(); if (!name.trim()) return; onAdd({ name: name.trim(), address: address.trim() || undefined, location: location.trim() || undefined, phone: phone.trim() || undefined, website: website.trim() || undefined, imageUrl: imageUrl.trim() || undefined, enabled: true }); setName(''); setAddress(''); setLocation(''); setPhone(''); setWebsite(''); setImageUrl(''); };
  return <section id="restaurants" className="scroll-mt-24 space-y-5">
    <div><p className="text-sm font-semibold uppercase tracking-[.16em] text-orange-700">Manually verified directory</p><h2 className="mt-1 text-3xl font-bold">My restaurants</h2><p className="mt-1 text-stone-600">Add real places and their verified menu entries. Wheel foods stay separately managed in My Foods.</p></div>
    <form onSubmit={submit} className="grid gap-2 rounded-2xl border border-stone-200 bg-white p-4 sm:grid-cols-2 lg:grid-cols-3"><input required className={field} value={name} onChange={(e) => setName(e.target.value)} placeholder="Restaurant name *" /><input className={field} value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street address" /><input className={field} value={location} onChange={(e) => setLocation(e.target.value)} placeholder="Area / location" /><input className={field} value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Phone" /><input className={field} value={website} onChange={(e) => setWebsite(e.target.value)} placeholder="Website URL" /><input className={field} value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="Image URL (optional)" /><button className="inline-flex min-h-11 items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-2.5 font-semibold text-white hover:bg-orange-700 sm:col-span-2 lg:col-span-3"><Plus size={18} />Add restaurant</button></form>
    {restaurants.length ? <div className="grid gap-4 lg:grid-cols-2">{restaurants.map((restaurant) => <RestaurantCard key={restaurant.id} restaurant={restaurant} foods={foods} onUpdate={onUpdate} onDelete={onDelete} onToggle={onToggle} onAddMenuItem={onAddMenuItem} onUpdateMenuItem={onUpdateMenuItem} onDeleteMenuItem={onDeleteMenuItem} />)}</div> : <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-8 text-center text-stone-500">No restaurants yet. Add a place above and enter only menu details you’ve verified.</div>}
    <p className="text-xs text-stone-500">Restaurant discovery can be connected to Google Places later. Menus and prices must be entered and verified separately.</p>
  </section>;
}
