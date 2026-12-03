import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Filter, MapPin, PackageSearch, Plus, Search, SlidersHorizontal } from 'lucide-react';
import { categoryAPI, getAssetUrl, listingAPI } from '../services/api';
import type { Category, Listing } from '../types';

interface ListingFilters {
  search: string;
  categoryId: number | null;
  priceFilter: string;
}

const PAGE_SIZE = 24;

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const selectedCategory = Number(searchParams.get('category')) || null;
  const [listings, setListings] = useState<Listing[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [draft, setDraft] = useState<ListingFilters>({ search: '', categoryId: selectedCategory, priceFilter: '' });
  const [filters, setFilters] = useState<ListingFilters>({ search: '', categoryId: selectedCategory, priceFilter: '' });
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const requestSequence = useRef(0);

  const loadListings = useCallback(async (activeFilters: ListingFilters, skip = 0) => {
    const sequence = ++requestSequence.current;
    if (skip === 0) {
      setLoading(true);
      setLoadingMore(false);
    }
    else setLoadingMore(true);
    setError('');
    try {
      const params: Parameters<typeof listingAPI.list>[0] = {
        skip,
        limit: PAGE_SIZE,
        search: activeFilters.search.trim() || undefined,
        category_id: activeFilters.categoryId || undefined,
      };
      if (activeFilters.priceFilter === '0') {
        params.free_only = true;
      } else if (activeFilters.priceFilter) {
        params.max_price = Number(activeFilters.priceFilter);
      }
      const { data } = await listingAPI.list(params);
      if (sequence !== requestSequence.current) return;
      setListings((current) => skip === 0 ? data : [...current, ...data]);
      setHasMore(data.length === PAGE_SIZE);
    } catch {
      if (sequence === requestSequence.current) {
        setError('We could not load listings. Check your connection and try again.');
      }
    } finally {
      if (sequence === requestSequence.current) {
        if (skip === 0) setLoading(false);
        else setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    categoryAPI.list()
      .then(({ data }) => setCategories(data))
      .catch(() => setError('Categories could not be loaded.'));
  }, []);

  useEffect(() => {
    setDraft((current) => ({ ...current, categoryId: selectedCategory }));
    setFilters((current) => ({ ...current, categoryId: selectedCategory }));
  }, [selectedCategory]);

  useEffect(() => {
    void loadListings(filters);
  }, [filters, loadListings]);

  const updateDraft = <K extends keyof ListingFilters>(key: K, value: ListingFilters[K]) => {
    setDraft((current) => ({ ...current, [key]: value }));
  };

  return (
    <main className="min-h-screen bg-slate-50">
      <section className="bg-gradient-to-br from-slate-950 via-slate-900 to-primary-900 text-white">
        <div className="mx-auto max-w-7xl px-5 pb-12 pt-12 sm:px-8 sm:pb-14 lg:px-10">
          <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-end">
            <div>
              <p className="text-sm font-bold uppercase tracking-[0.18em] text-emerald-300">The campus shelf</p>
              <h1 className="mt-2 text-4xl font-black tracking-tight sm:text-5xl">Find something useful.</h1>
              <p className="mt-3 max-w-xl text-slate-300">Good finds, shared by students around you. Borrow free or rent for a fair price.</p>
            </div>
            <Link to="/listings/create" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 py-3 font-bold text-white transition hover:bg-primary-400">
              <Plus size={18} /> List an item
            </Link>
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              setFilters(draft);
            }}
            className="mt-9 grid gap-3 rounded-2xl border border-white/10 bg-white/10 p-3 backdrop-blur-md md:grid-cols-[minmax(0,1fr)_220px_190px_auto]"
          >
            <label className="flex items-center gap-3 rounded-xl bg-white px-4 text-slate-400">
              <Search size={18} />
              <input
                type="search"
                value={draft.search}
                onChange={(event) => updateDraft('search', event.target.value)}
                placeholder="Search books, gear, calculators..."
                className="h-12 w-full bg-transparent text-sm text-slate-900 outline-none placeholder:text-slate-400"
              />
            </label>
            <select
              value={draft.categoryId ?? ''}
              onChange={(event) => updateDraft('categoryId', event.target.value ? Number(event.target.value) : null)}
              className="h-12 rounded-xl border-0 bg-white px-4 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-primary-400"
              aria-label="Filter by category"
            >
              <option value="">All categories</option>
              {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
            <select
              value={draft.priceFilter}
              onChange={(event) => updateDraft('priceFilter', event.target.value)}
              className="h-12 rounded-xl border-0 bg-white px-4 text-sm font-medium text-slate-700 outline-none focus:ring-2 focus:ring-primary-400"
              aria-label="Filter by price"
            >
              <option value="">Any price</option>
              <option value="0">Free</option>
              <option value="500">Under ₹500</option>
              <option value="1000">Under ₹1,000</option>
              <option value="5000">Under ₹5,000</option>
            </select>
            <button type="submit" className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-primary-500 px-5 font-bold text-white transition hover:bg-primary-400">
              <SlidersHorizontal size={17} /> Find items
            </button>
          </form>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-10 sm:px-8 lg:px-10">
        <div className="mb-6 flex items-end justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-500">{loading ? 'Looking around campus…' : `${listings.length} ${listings.length === 1 ? 'item' : 'items'} to explore`}</p>
            <h2 className="mt-1 text-2xl font-black tracking-tight text-slate-950">Campus items</h2>
          </div>
          <div className="hidden items-center gap-2 text-xs font-medium text-slate-500 sm:flex"><Filter size={15} /> Student listings</div>
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2].map((item) => <div key={item} className="h-80 animate-pulse rounded-3xl bg-slate-200" />)}
          </div>
        ) : listings.length > 0 ? (
          <>
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {listings.map((listing) => (
                <Link key={listing.id} to={`/listings/${listing.id}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:border-primary-200 hover:shadow-xl hover:shadow-slate-900/10">
                  <div className="relative h-56 overflow-hidden bg-gradient-to-br from-primary-50 to-slate-100">
                    {listing.primary_image ? (
                      <img src={getAssetUrl(listing.primary_image)} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                    ) : (
                      <div className="flex h-full items-center justify-center text-primary-300"><PackageSearch size={46} /></div>
                    )}
                    <span className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-bold shadow-sm ${listing.price === 0 ? 'bg-primary-600 text-white' : 'bg-white/95 text-slate-800'}`}>
                      {listing.price === 0 ? 'Free to borrow' : `₹${listing.price} / day`}
                    </span>
                    {!listing.is_available && <span className="absolute right-4 top-4 rounded-full bg-slate-900/80 px-3 py-1.5 text-xs font-bold text-white">On loan</span>}
                  </div>
                  <div className="p-5">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="text-lg font-bold text-slate-900 group-hover:text-primary-800">{listing.title}</h3>
                      <ArrowRight size={17} className="mt-1 shrink-0 text-slate-300 transition group-hover:translate-x-1 group-hover:text-primary-700" />
                    </div>
                    <p className="mt-2 line-clamp-2 min-h-10 text-sm leading-5 text-slate-600">{listing.description}</p>
                    <div className="mt-5 flex items-center justify-between border-t border-slate-100 pt-4 text-xs text-slate-500">
                      <span className="font-semibold text-slate-700">{listing.owner_name}</span>
                      <span className="inline-flex items-center gap-1"><MapPin size={13} /> {listing.hostel_block || 'Campus'}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
            {hasMore && (
              <div className="mt-8 text-center">
                <button type="button" onClick={() => void loadListings(filters, listings.length)} disabled={loadingMore} className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-primary-300 hover:bg-primary-50 disabled:opacity-60">
                  {loadingMore ? 'Loading more…' : 'Load more items'}
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
            <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary-50 text-primary-700"><PackageSearch size={29} /></span>
            <h3 className="mt-5 text-xl font-black text-slate-900">No items match just yet</h3>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-slate-500">Try another search or list something you think a fellow student could use.</p>
            <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
              <button type="button" onClick={() => { const cleared = { search: '', categoryId: null, priceFilter: '' }; setDraft(cleared); setFilters(cleared); }} className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50">Clear filters</button>
              <Link to="/listings/create" className="inline-flex items-center justify-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-bold text-white hover:bg-primary-800">Share an item <ArrowRight size={16} /></Link>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
