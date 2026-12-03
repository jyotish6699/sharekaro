import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Bell, PackagePlus, PackageSearch, Sparkles } from 'lucide-react';
import { getAssetUrl, listingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Listing } from '../types';

const PAGE_SIZE = 24;

export default function Dashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const requestSequence = useRef(0);

  const loadListings = useCallback(async (skip = 0) => {
    if (!user) return;
    const sequence = ++requestSequence.current;
    if (skip === 0) {
      setLoading(true);
      setLoadingMore(false);
    } else {
      setLoadingMore(true);
    }
    setError('');
    try {
      const { data } = await listingAPI.list({ skip, limit: PAGE_SIZE, owner_id: user.id });
      if (sequence !== requestSequence.current) return;
      setListings((current) => skip === 0 ? data : [...current, ...data]);
      setHasMore(data.length === PAGE_SIZE);
    } catch {
      if (sequence === requestSequence.current) {
        setError('Your listings could not be loaded. Please try again later.');
      }
    } finally {
      if (sequence === requestSequence.current) {
        if (skip === 0) setLoading(false);
        else setLoadingMore(false);
      }
    }
  }, [user]);

  useEffect(() => {
    void loadListings();
  }, [loadListings]);

  return (
    <main className="min-h-screen bg-slate-50">
      <div className="mx-auto max-w-7xl px-5 py-8 sm:px-8 lg:px-10 lg:py-12">
        <section className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-slate-950 via-slate-900 to-primary-900 px-6 py-8 text-white sm:px-9 sm:py-10">
          <div className="pointer-events-none absolute -right-10 -top-20 h-72 w-72 rounded-full bg-primary-400/20 blur-3xl" />
          <div className="relative flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <p className="flex items-center gap-2 text-sm font-bold text-emerald-200"><Sparkles size={16} /> YOUR SHAREKARO SPACE</p>
              <h1 className="mt-3 text-3xl font-black tracking-tight sm:text-4xl">Good to see you, {user?.full_name.split(' ')[0]}.</h1>
              <p className="mt-2 text-slate-300">Your campus sharing activity, all in one place.</p>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-xs font-semibold"><Sparkles size={14} className="text-emerald-300" /> Campus member</div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/transactions" className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold transition hover:bg-white/15"><Bell size={17} /> Borrowing activity</Link>
              <Link to="/listings/create" className="inline-flex items-center gap-2 rounded-xl bg-primary-500 px-4 py-3 text-sm font-bold transition hover:bg-primary-400"><PackagePlus size={17} /> List an item</Link>
            </div>
          </div>
        </section>

        <section className="mt-7 grid gap-4 sm:grid-cols-3">
          <Link to="/listings/create" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-700"><PackagePlus size={21} /></span>
            <h2 className="mt-4 font-bold text-slate-900">Share something</h2>
            <p className="mt-1 text-sm text-slate-500">List an item someone nearby needs.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary-700">Create listing <ArrowRight size={15} /></span>
          </Link>
          <Link to="/marketplace" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600"><PackageSearch size={21} /></span>
            <h2 className="mt-4 font-bold text-slate-900">Find what you need</h2>
            <p className="mt-1 text-sm text-slate-500">Explore student listings around campus.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary-700">Explore items <ArrowRight size={15} /></span>
          </Link>
          <Link to="/wanted-requests" className="group rounded-2xl border border-slate-200 bg-white p-5 transition hover:-translate-y-0.5 hover:border-primary-200 hover:shadow-lg">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-sky-50 text-sky-700"><Bell size={21} /></span>
            <h2 className="mt-4 font-bold text-slate-900">See what students need</h2>
            <p className="mt-1 text-sm text-slate-500">Find a wanted post and help out.</p>
            <span className="mt-4 inline-flex items-center gap-1 text-sm font-bold text-primary-700">Browse requests <ArrowRight size={15} /></span>
          </Link>
        </section>

        <section className="mt-10">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div><p className="text-sm font-bold uppercase tracking-[0.16em] text-primary-700">Your inventory</p><h2 className="mt-1 text-2xl font-black text-slate-950">Items you’ve listed</h2></div>
            <Link to="/listings/create" className="text-sm font-bold text-primary-700 hover:text-primary-900">Add item <ArrowRight size={15} className="inline" /></Link>
          </div>
          {error && <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[0, 1, 2].map((item) => <div key={item} className="h-52 animate-pulse rounded-2xl bg-slate-200" />)}</div>
          ) : listings.length ? (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {listings.map((listing) => (
                  <Link key={listing.id} to={`/listings/${listing.id}`} className="group flex gap-4 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-primary-200 hover:shadow-md">
                    <div className="h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-primary-50">
                      {listing.primary_image ? <img src={getAssetUrl(listing.primary_image)} alt={listing.title} className="h-full w-full object-cover" /> : <div className="flex h-full items-center justify-center text-primary-400"><PackageSearch size={25} /></div>}
                    </div>
                    <div className="min-w-0 flex-1">
                      <h3 className="truncate font-bold text-slate-900 group-hover:text-primary-800">{listing.title}</h3>
                      <p className="mt-1 text-sm text-slate-500">{listing.price === 0 ? 'Free to borrow' : `₹${listing.price} / day`}</p>
                      <span className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-xs font-bold ${listing.is_available ? 'bg-primary-50 text-primary-800' : 'bg-amber-50 text-amber-800'}`}>{listing.is_available ? 'Available' : 'On request'}</span>
                    </div>
                  </Link>
                ))}
              </div>
              {hasMore && (
                <div className="mt-6 text-center">
                  <button type="button" onClick={() => void loadListings(listings.length)} disabled={loadingMore} className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-primary-300 hover:bg-primary-50 disabled:opacity-60">
                    {loadingMore ? 'Loading more…' : 'Load more listings'}
                  </button>
                </div>
              )}
            </>
          ) : (
            <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
              <PackageSearch size={34} className="mx-auto text-primary-500" />
              <h3 className="mt-3 font-bold text-slate-900">Your shelf is ready</h3>
              <p className="mt-1 text-sm text-slate-500">Items you list will show up here.</p>
              <Link to="/listings/create" className="mt-5 inline-flex items-center gap-2 rounded-xl bg-primary-700 px-5 py-3 text-sm font-bold text-white hover:bg-primary-800">Create your first listing <ArrowRight size={16} /></Link>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
