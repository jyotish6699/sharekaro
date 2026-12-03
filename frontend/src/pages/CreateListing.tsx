import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, ImagePlus, MapPin, ShieldCheck, Trash2, UploadCloud } from 'lucide-react';
import { categoryAPI, listingAPI } from '../services/api';
import type { Category } from '../types';

const MAX_IMAGES = 5;
const MAX_IMAGE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/gif', 'image/webp']);

interface ListingForm {
  title: string;
  description: string;
  categoryId: string;
  price: string;
  deposit: string;
  condition: string;
  location: string;
}

export default function CreateListing() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<ListingForm>({ title: '', description: '', categoryId: '', price: '0', deposit: '', condition: 'good', location: '' });
  const [images, setImages] = useState<File[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const previews = useMemo(() => images.map((image) => URL.createObjectURL(image)), [images]);

  useEffect(() => () => previews.forEach((url) => URL.revokeObjectURL(url)), [previews]);

  useEffect(() => {
    categoryAPI.list()
      .then(({ data }) => setCategories(data))
      .catch(() => setError('Categories could not be loaded. Please refresh and try again.'))
      .finally(() => setLoadingCategories(false));
  }, []);

  const updateForm = <K extends keyof ListingForm>(key: K, value: ListingForm[K]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  const addImages = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(event.currentTarget.files || []);
    event.currentTarget.value = '';
    setError('');
    if (images.length + selected.length > MAX_IMAGES) {
      setError(`Choose up to ${MAX_IMAGES} photos.`);
      return;
    }
    const invalidType = selected.find((image) => !ALLOWED_IMAGE_TYPES.has(image.type));
    if (invalidType) {
      setError('Use JPEG, PNG, GIF, or WEBP photos.');
      return;
    }
    const tooLarge = selected.find((image) => image.size > MAX_IMAGE_BYTES);
    if (tooLarge) {
      setError('Each photo must be 10 MB or smaller.');
      return;
    }
    setImages((current) => [...current, ...selected]);
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    setError('');
    try {
      const payload = new FormData();
      payload.append('title', form.title.trim());
      payload.append('description', form.description.trim());
      payload.append('category_id', form.categoryId);
      payload.append('price', form.price || '0');
      payload.append('security_deposit', form.deposit || '0');
      payload.append('condition', form.condition);
      if (form.location.trim()) payload.append('hostel_block', form.location.trim());
      images.forEach((image) => payload.append('files', image));
      const { data } = await listingAPI.create(payload);
      navigate(`/listings/${data.id}`);
    } catch (submitError: any) {
      setError(submitError.response?.data?.detail || 'Your listing could not be created. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-6xl px-5 py-9 sm:px-8 lg:py-12">
        <Link to="/dashboard" className="inline-flex items-center gap-2 text-sm font-semibold text-slate-500 transition hover:text-primary-800"><ArrowLeft size={16} /> Back to dashboard</Link>
        <div className="mt-5 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
          <section>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Give it another life</p>
            <h1 className="mt-2 text-4xl font-black tracking-tight text-slate-950">List an item</h1>
            <p className="mt-3 max-w-2xl text-slate-600">Add a clear photo and a few details. Students nearby can request to borrow or rent it.</p>

            {error && <div role="alert" className="mt-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}

            <form onSubmit={submit} className="mt-7 space-y-6 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
              <div>
                <label htmlFor="listing-title" className="text-sm font-bold text-slate-800">What are you sharing?</label>
                <input id="listing-title" value={form.title} onChange={(event) => updateForm('title', event.target.value)} placeholder="e.g. Scientific calculator" maxLength={120} required className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100" />
              </div>
              <div>
                <label htmlFor="listing-description" className="text-sm font-bold text-slate-800">Tell students a little more</label>
                <textarea id="listing-description" value={form.description} onChange={(event) => updateForm('description', event.target.value)} placeholder="Condition, what's included, and anything a borrower should know…" rows={4} maxLength={2000} required className="mt-2 w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-primary-500 focus:bg-white focus:ring-4 focus:ring-primary-100" />
                <p className="mt-1 text-right text-xs text-slate-400">{form.description.length}/2000</p>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="listing-category" className="text-sm font-bold text-slate-800">Category</label>
                  <select id="listing-category" value={form.categoryId} onChange={(event) => updateForm('categoryId', event.target.value)} disabled={loadingCategories} required className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100">
                    <option value="">{loadingCategories ? 'Loading categories…' : 'Choose a category'}</option>
                    {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
                  </select>
                </div>
                <div>
                  <label htmlFor="listing-condition" className="text-sm font-bold text-slate-800">Condition</label>
                  <select id="listing-condition" value={form.condition} onChange={(event) => updateForm('condition', event.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-4 py-3.5 text-slate-800 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100">
                    <option value="excellent">Excellent</option><option value="good">Good</option><option value="fair">Fair</option><option value="new">Like new</option>
                  </select>
                </div>
              </div>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="listing-price" className="text-sm font-bold text-slate-800">Price per day</label>
                  <div className="relative mt-2"><span className="absolute left-4 top-3.5 text-slate-500">₹</span><input id="listing-price" type="number" min="0" step="1" value={form.price} onChange={(event) => updateForm('price', event.target.value)} className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-9 pr-4 text-slate-900 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100" /></div>
                  <p className="mt-1.5 text-xs text-slate-500">Set to 0 to lend it for free.</p>
                </div>
                <div>
                  <label htmlFor="listing-deposit" className="text-sm font-bold text-slate-800">Refundable deposit <span className="font-normal text-slate-400">(optional)</span></label>
                  <div className="relative mt-2"><span className="absolute left-4 top-3.5 text-slate-500">₹</span><input id="listing-deposit" type="number" min="0" step="1" value={form.deposit} onChange={(event) => updateForm('deposit', event.target.value)} placeholder="0" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-9 pr-4 text-slate-900 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100" /></div>
                </div>
              </div>
              <div>
                <label htmlFor="listing-location" className="text-sm font-bold text-slate-800">Pickup area</label>
                <div className="relative mt-2"><MapPin size={17} className="absolute left-4 top-3.5 text-slate-400" /><input id="listing-location" value={form.location} onChange={(event) => updateForm('location', event.target.value)} placeholder="Hostel, block, or campus landmark" className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3.5 pl-11 pr-4 text-slate-900 outline-none focus:border-primary-500 focus:ring-4 focus:ring-primary-100" /></div>
              </div>

              <div>
                <div className="flex items-end justify-between gap-3">
                  <div><p className="text-sm font-bold text-slate-800">Item photos</p><p className="mt-1 text-xs text-slate-500">JPEG, PNG, GIF or WEBP · up to 10 MB each</p></div>
                  <span className="text-xs font-semibold text-slate-500">{images.length}/{MAX_IMAGES}</span>
                </div>
                <label className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-300 bg-slate-50 px-5 py-7 text-center transition hover:border-primary-400 hover:bg-primary-50/50">
                  <UploadCloud size={26} className="text-primary-700" />
                  <span className="mt-2 text-sm font-bold text-slate-800">Choose photos</span>
                  <span className="mt-1 text-xs text-slate-500">Make the item easy to recognize</span>
                  <input type="file" accept="image/jpeg,image/png,image/gif,image/webp" multiple disabled={images.length >= MAX_IMAGES} onChange={addImages} className="sr-only" />
                </label>
                {images.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {images.map((image, index) => (
                      <div key={`${image.name}-${image.lastModified}`} className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100">
                        <img src={previews[index]} alt={`Selected item photo ${index + 1}`} className="h-32 w-full object-cover" />
                        {index === 0 && <span className="absolute bottom-2 left-2 rounded-full bg-slate-950/75 px-2 py-1 text-[10px] font-bold text-white">Cover photo</span>}
                        <button type="button" onClick={() => setImages((current) => current.filter((_, imageIndex) => imageIndex !== index))} aria-label={`Remove ${image.name}`} className="absolute right-2 top-2 rounded-full bg-white/95 p-1.5 text-slate-700 shadow transition hover:bg-red-50 hover:text-red-600">
                          <Trash2 size={15} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <button type="submit" disabled={submitting || loadingCategories} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-4 font-bold text-white shadow-sm transition hover:bg-primary-800 disabled:cursor-not-allowed disabled:opacity-60">
                <ImagePlus size={19} /> {submitting ? 'Publishing your listing…' : 'Publish listing'}
              </button>
            </form>
          </section>

          <aside className="space-y-4 lg:sticky lg:top-28">
            <div className="rounded-3xl bg-gradient-to-br from-primary-800 to-teal-700 p-6 text-white shadow-lg shadow-primary-900/10">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-white/15"><ShieldCheck size={22} /></span>
              <h2 className="mt-5 text-xl font-black">A good listing builds trust</h2>
              <ul className="mt-4 space-y-3 text-sm text-emerald-50/90">
                <li>• Use a real photo of the item.</li>
                <li>• Be clear about wear and included accessories.</li>
                <li>• Agree on handover and return in the app.</li>
              </ul>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5">
              <p className="text-sm font-bold text-slate-900">No platform payment processing</p>
              <p className="mt-1 text-sm leading-6 text-slate-500">Coordinate payment and pickup directly with the other student. The transaction timeline keeps confirmations clear.</p>
            </div>
            <Link to="/marketplace" className="inline-flex items-center gap-2 px-1 text-sm font-bold text-slate-600 hover:text-primary-800"><ArrowLeft size={15} /> Browse other items</Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
