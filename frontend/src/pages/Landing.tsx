import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDownRight,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Boxes,
  MessageCircle,
  MapPin,
  PackageSearch,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { categoryAPI, getAssetUrl, listingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import type { Category, Listing } from '../types';

export default function Landing() {
  const { isAuthenticated, user } = useAuth();
  const [categories, setCategories] = useState<Category[]>([]);
  const [featured, setFeatured] = useState<Listing[]>([]);

  useEffect(() => {
    categoryAPI.list().then(({ data }) => setCategories(data)).catch(() => setCategories([]));
    listingAPI.list({ limit: 9 }).then(({ data }) => setFeatured(data)).catch(() => setFeatured([]));
  }, []);

  return (
    <main className="overflow-hidden bg-[#f7faf8]">
      <section className="landing-hero relative isolate overflow-hidden text-white">
        <div aria-hidden="true" className="landing-grid pointer-events-none absolute inset-0" />
        <div aria-hidden="true" className="landing-orb landing-orb-one pointer-events-none absolute -right-36 -top-32 h-[34rem] w-[34rem] rounded-full bg-primary-400/25 blur-3xl" />
        <div aria-hidden="true" className="landing-orb landing-orb-two pointer-events-none absolute -bottom-48 left-1/4 h-[28rem] w-[28rem] rounded-full bg-emerald-400/15 blur-3xl" />
        <div className="relative mx-auto grid max-w-7xl items-center gap-14 px-5 pb-20 pt-16 sm:px-8 sm:pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:px-10 lg:py-28">
          <div className="landing-enter max-w-2xl">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-emerald-100 backdrop-blur">
              <MapPin size={15} /> Made for the LPU campus
            </div>
            <h1 className="text-5xl font-black leading-[1.04] tracking-tight sm:text-6xl lg:text-7xl">
              Good things
              <span className="block bg-gradient-to-r from-emerald-300 to-cyan-200 bg-clip-text text-transparent">go further</span>
              when we share.
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-slate-300 sm:text-xl">
              Borrow the calculator you need. Lend the book gathering dust. A trusted campus community for the things we use together.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link to="/marketplace" className="inline-flex items-center justify-center gap-2 rounded-2xl bg-primary-500 px-6 py-4 font-bold text-white shadow-xl shadow-primary-950/30 transition hover:-translate-y-0.5 hover:bg-primary-400">
                Explore the marketplace <ArrowRight size={18} />
              </Link>
              <Link to="/listings/create" className="inline-flex items-center justify-center gap-2 rounded-2xl border border-white/20 bg-white/5 px-6 py-4 font-bold text-white transition hover:bg-white/10">
                Share an item <ArrowDownRight size={18} />
              </Link>
            </div>
            <div className="mt-10 flex flex-wrap items-center gap-x-7 gap-y-3 text-sm text-slate-300">
              <span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-emerald-300" /> Campus sharing community</span>
              <span className="inline-flex items-center gap-2"><Sparkles size={17} className="text-amber-300" /> Borrow free or rent fairly</span>
            </div>
          </div>

          <div className="landing-enter landing-enter-delay-2 relative mx-auto w-full max-w-lg">
            <div aria-hidden="true" className="landing-orb landing-orb-three absolute -left-5 top-10 h-24 w-24 rounded-3xl bg-emerald-300/25 blur-2xl" />
            <div aria-hidden="true" className="landing-orb landing-orb-four absolute -right-6 bottom-7 h-32 w-32 rounded-full bg-cyan-400/25 blur-2xl" />
            <div className="landing-float-card relative rotate-1 rounded-[2rem] border border-white/15 bg-white/10 p-3 shadow-2xl shadow-black/30 backdrop-blur-xl">
              {featured[0]?.primary_image ? (
                <img src={getAssetUrl(featured[0].primary_image)} alt={featured[0].title} className="h-72 w-full rounded-[1.5rem] object-cover sm:h-80" />
              ) : (
                <div className="flex h-72 flex-col items-center justify-center rounded-[1.5rem] bg-gradient-to-br from-primary-600 to-teal-900 sm:h-80">
                  <div className="mb-5 flex h-24 w-24 items-center justify-center rounded-[2rem] border border-white/20 bg-white/10">
                    <Boxes size={46} className="text-emerald-100" />
                  </div>
                  <p className="text-sm font-semibold text-emerald-100">One campus. More possibilities.</p>
                  <p className="mt-2 text-xs text-white/60">Find what you need, share what you have.</p>
                </div>
              )}
              <div className="flex items-center justify-between gap-4 px-3 py-4">
                <div className="min-w-0">
                  <p className="truncate font-bold">{featured[0]?.title || 'Your next useful find'}</p>
                  <p className="mt-1 flex items-center gap-1 text-sm text-slate-300"><MapPin size={13} /> {featured[0]?.hostel_block || 'Around your campus'}</p>
                </div>
                <span className="shrink-0 rounded-full bg-emerald-300/15 px-3 py-1.5 text-sm font-bold text-emerald-200">
                  {featured[0] ? (featured[0].price === 0 ? 'Free' : `₹${featured[0].price}`) : 'ShareKaro'}
                </span>
              </div>
            </div>
            <div className="absolute -bottom-7 -left-8 hidden items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 text-slate-900 shadow-xl sm:flex">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-primary-700"><BadgeCheck size={22} /></span>
              <span><strong className="block text-sm">Built on trust</strong><small className="text-slate-500">Students helping students</small></span>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Find your next thing</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Browse by category</h2>
          </div>
          <Link to="/marketplace" className="hidden items-center gap-2 text-sm font-bold text-primary-700 hover:text-primary-900 sm:flex">All items <ArrowRight size={16} /></Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {categories.map((category, index) => (
            <Link key={category.id} to={`/marketplace?category=${category.id}`} className="group rounded-2xl border border-slate-200 bg-white p-4 transition hover:-translate-y-1 hover:border-primary-200 hover:shadow-lg hover:shadow-primary-900/5">
              <span className={`mb-7 flex h-11 w-11 items-center justify-center rounded-xl ${index % 2 ? 'bg-orange-50 text-orange-600' : 'bg-primary-50 text-primary-700'}`}>
                {index % 2 ? <BookOpen size={20} /> : <PackageSearch size={20} />}
              </span>
              <span className="block text-sm font-bold text-slate-800 group-hover:text-primary-800">{category.name}</span>
            </Link>
          ))}
          {categories.length === 0 && (
            <Link to="/marketplace" className="col-span-2 inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white p-5 text-sm font-semibold text-slate-600 sm:col-span-3 lg:col-span-6">
              Browse all campus items <ArrowRight size={16} />
            </Link>
          )}
        </div>
      </section>

      <section className="border-y border-slate-200 bg-white">
        <div className="mx-auto grid max-w-7xl gap-10 px-5 py-16 sm:px-8 lg:grid-cols-[0.75fr_1.25fr] lg:px-10 lg:py-20">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Simple by design</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Sharing is the easy part.</h2>
            <p className="mt-4 max-w-md leading-7 text-slate-600">Find an item nearby, agree on the details, and keep the handover and return clear for both students.</p>
            <Link to="/marketplace" className="mt-7 inline-flex items-center gap-2 font-bold text-primary-700 hover:text-primary-900">See what’s available <ArrowRight size={17} /></Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { n: '01', title: 'Find it nearby', body: 'Search campus listings by category, price, and location.', icon: PackageSearch },
              { n: '02', title: 'Agree together', body: 'Send a request and confirm the borrowing details with the owner.', icon: MessageCircle },
              { n: '03', title: 'Return with trust', body: 'Both students confirm each handover in the transaction timeline.', icon: ShieldCheck },
            ].map(({ n, title, body, icon: Icon }) => (
              <article key={n} className="landing-step-card rounded-2xl bg-slate-50 p-5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black tracking-widest text-primary-700">{n}</span>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-primary-700 shadow-sm"><Icon size={19} /></span>
                </div>
                <h3 className="mt-8 font-bold text-slate-900">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-slate-600">{body}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-5 py-16 sm:px-8 lg:px-10 lg:py-20">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <p className="text-sm font-bold uppercase tracking-[0.18em] text-primary-700">Fresh on campus</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Recently shared</h2>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link to="/wanted-requests" className="inline-flex items-center gap-2 text-sm font-bold text-primary-700 hover:text-primary-900">Wanted requests <ArrowRight size={16} /></Link>
            <Link to="/marketplace" className="inline-flex items-center gap-2 text-sm font-bold text-primary-700 hover:text-primary-900">Browse all items <ArrowRight size={16} /></Link>
          </div>
        </div>
        {featured.length > 0 ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((listing) => (
              <Link key={listing.id} to={`/listings/${listing.id}`} className="group overflow-hidden rounded-3xl border border-slate-200 bg-white transition hover:-translate-y-1 hover:shadow-xl hover:shadow-slate-900/10">
                <div className="relative h-52 bg-slate-100">
                  {listing.primary_image ? <img src={getAssetUrl(listing.primary_image)} alt={listing.title} className="h-full w-full object-cover transition duration-500 group-hover:scale-105" /> : <div className="flex h-full items-center justify-center text-primary-300"><PackageSearch size={42} /></div>}
                  <span className="absolute left-4 top-4 rounded-full bg-white/95 px-3 py-1.5 text-xs font-bold text-slate-800 shadow">{listing.price === 0 ? 'Free to borrow' : `₹${listing.price} / day`}</span>
                </div>
                <div className="p-5">
                  <h3 className="font-bold text-slate-900">{listing.title}</h3>
                  <p className="mt-2 line-clamp-2 text-sm text-slate-600">{listing.description}</p>
                  <div className="mt-4 flex items-center justify-between text-xs text-slate-500">
                    <span>{listing.owner_name}</span><span>{listing.hostel_block || 'Campus pickup'}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-dashed border-slate-300 bg-white px-6 py-12 text-center">
            <PackageSearch size={32} className="mx-auto text-primary-600" />
            <h3 className="mt-3 font-bold text-slate-900">Be the first to share something</h3>
            <p className="mt-1 text-sm text-slate-500">Your useful item could be exactly what another student needs.</p>
            <Link to="/listings/create" className="mt-5 inline-flex rounded-xl bg-primary-700 px-5 py-3 text-sm font-bold text-white hover:bg-primary-800">List an item</Link>
          </div>
        )}
      </section>

      <section className="landing-cta relative mx-5 mb-12 overflow-hidden rounded-[2rem] text-white sm:mx-8 lg:mx-auto lg:max-w-7xl">
        <div aria-hidden="true" className="landing-cta-orb pointer-events-none absolute -right-16 -top-32 h-80 w-80 rounded-full bg-emerald-200/20 blur-3xl" />
        <div className="relative flex flex-col items-start justify-between gap-6 px-7 py-10 sm:flex-row sm:items-center sm:px-12 sm:py-12">
          <div className="landing-enter">
            <p className="text-sm font-bold uppercase tracking-[0.16em] text-emerald-100">{isAuthenticated ? 'Your campus, your community' : 'Pass it on'}</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">{isAuthenticated ? `Keep sharing${user?.full_name ? `, ${user.full_name.split(' ')[0]}` : ''}.` : 'Make campus life a little lighter.'}</h2>
            <p className="mt-2 text-emerald-50/90">{isAuthenticated ? 'Your ShareKaro space is ready whenever you are.' : 'Create a free account and start sharing with your community.'}</p>
          </div>
          {isAuthenticated ? (
            <div className="flex flex-wrap gap-3">
              <Link to="/dashboard" className="inline-flex shrink-0 items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-6 py-4 font-bold text-white transition hover:-translate-y-0.5 hover:bg-white/20">My dashboard <ArrowRight size={18} /></Link>
              <Link to="/listings/create" className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-6 py-4 font-bold text-primary-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50">Share an item <ArrowRight size={18} /></Link>
            </div>
          ) : (
            <Link to="/register" className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-white px-6 py-4 font-bold text-primary-800 shadow-lg transition hover:-translate-y-0.5 hover:bg-emerald-50">Join ShareKaro <ArrowRight size={18} /></Link>
          )}
        </div>
      </section>
    </main>
  );
}
