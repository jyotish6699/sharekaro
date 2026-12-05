import { useEffect, useState } from 'react';
import { categoryAPI, listingAPI } from '../services/api';
import { Search, Filter, Plus, List } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Marketplace() {
  const [listings, setListings] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState<number | null>(null);
  const [priceFilter, setPriceFilter] = useState<string>('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    categoryAPI.list().then(r => setCategories(r.data)).catch(() => {});
    loadListings();
  }, []);

  const loadListings = async () => {
    setLoading(true);
    try {
      const maxPrice = priceFilter && priceFilter !== '0' ? Number(priceFilter) : undefined;
      const res = await listingAPI.list({
        search: search || undefined,
        category_id: categoryId || undefined,
        max_price: maxPrice,
        free_only: priceFilter === '0' ? true : undefined,
      });
      setListings(res.data);
    } catch {}
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Marketplace</h1>
            <p className="text-gray-600">Borrow and rent items from fellow students</p>
          </div>
          <Link to="/listings/create" className="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-primary-700 transition flex items-center gap-2">
            <Plus size={18} /> List an Item
          </Link>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search size={18} className="absolute left-3 top-3 text-gray-400" />
            <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search items..." className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
          <select value={categoryId || ''} onChange={(e) => setCategoryId(e.target.value ? Number(e.target.value) : null)} className="pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={priceFilter} onChange={(e) => setPriceFilter(e.target.value)} className="pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none bg-white">
            <option value="">Any Price</option>
            <option value="0">Free</option>
            <option value="500">Under ₹500</option>
            <option value="1000">Under ₹1,000</option>
            <option value="5000">Under ₹5,000</option>
          </select>
          <button onClick={loadListings} className="bg-primary-600 text-white px-5 py-3 rounded-lg font-semibold hover:bg-primary-700 transition flex items-center gap-2">
            <Filter size={18} /> Apply
          </button>
        </div>

        {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}

        {!loading && listings.length === 0 && (
          <div className="text-center py-16">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><List size={32} className="text-gray-400" /></div>
            <p className="text-gray-500">No listings found.</p>
          </div>
        )}

        {!loading && listings.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {listings.map((l: any) => (
              <Link key={l.id} to={`/listings/${l.id}`} className="block bg-white rounded-xl border border-gray-100 shadow-sm hover:shadow-md hover:-translate-y-1 transition overflow-hidden focus:outline-none focus:ring-2 focus:ring-primary-500">
                <div className="h-48 relative overflow-hidden">
                  {l.primary_image ? (
                    <img src={l.primary_image} alt={l.title} className="w-full h-full object-cover" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-300"><List size={32} /></div>
                  )}
                  {l.price === 0 && (
                    <div className="absolute top-3 left-3 bg-green-600 text-white text-xs px-2 py-1 rounded">Free</div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 line-clamp-1 mb-1">{l.title}</h3>
                  <p className="text-gray-500 text-sm line-clamp-2 mb-3">{l.description}</p>
                  <div className="flex justify-between items-end">
                    <span className="text-lg font-bold text-primary-600">₹{l.price}</span>
                    <span className="text-xs text-gray-500">{l.condition}</span>
                  </div>
                  <div className="mt-3 flex items-center gap-1 text-xs text-gray-400">
                    <span>{l.owner_name}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
