import { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { listingAPI } from '../services/api';
import { List, Shield, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard() {
  const { user } = useAuth();
  const [listings, setListings] = useState<any[]>([]);

  useEffect(() => {
    listingAPI.list({ limit: 6 }).then(r => setListings(r.data)).catch(() => {});
  }, []);

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8 flex justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Student Dashboard</h1>
            <p className="text-gray-600">Welcome back, {user?.full_name}</p>
          </div>
          <div className="flex items-center gap-3 px-4 py-2 bg-primary-100 text-primary-700 rounded-full text-sm font-medium flex-shrink-0">
            {user?.is_verified ? (<span className="flex items-center gap-1"><Shield size={14} /> Verified</span>) : (<span className="flex items-center gap-1"><Shield className="text-gray-400" size={14} /> Unverified</span>)}
          </div>
        </div>

        {!user?.is_verified && (
          <div className="mb-8 flex flex-col gap-4 rounded-2xl border border-amber-200 bg-amber-50 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div><p className="font-semibold text-amber-950">Verify your LPU student account</p><p className="text-sm text-amber-800">Verification is required before you can send borrow or rent requests.</p></div>
            <Link to="/verify" className="rounded-lg bg-primary-600 px-5 py-2.5 text-center font-semibold text-white hover:bg-primary-700">Verify now</Link>
          </div>
        )}

        <div className="grid md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Active Listings</p><h3 className="text-2xl font-bold">{user?.active_listings || 0}</h3></div><div className="p-2 bg-blue-50 rounded-lg"><List size={24} className="text-blue-600" /></div></div></div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Completed Transactions</p><h3 className="text-2xl font-bold">{user?.completed_transactions || 0}</h3></div><div className="p-2 bg-green-50 rounded-lg"><Star size={24} className="text-green-600" /></div></div></div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Average Rating</p><h3 className="text-2xl font-bold">{user?.average_rating?.toFixed(1) || '0.0'}</h3></div><div className="p-2 bg-yellow-50 rounded-lg"><Star size={24} className="text-yellow-600" /></div></div></div>
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm"><div className="flex justify-between items-start"><div><p className="text-gray-500 text-sm">Verification</p><h3 className="text-2xl font-bold">{user?.is_verified ? 'Verified' : 'Pending'}</h3></div><div className="p-2 bg-gray-50 rounded-lg"><Shield size={24} className="text-gray-600" /></div></div></div>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden">
          <div className="p-6 border-b border-gray-100"><h3 className="text-lg font-bold text-gray-900">Your Listings</h3></div>
          <div className="p-6">
            {listings.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><List size={28} className="text-gray-400" /></div>
                <p className="text-gray-500">No listings yet.</p>
                <button className="mt-4 text-primary-600 font-medium hover:underline">Create Listing</button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {listings.slice(0, 6).map((l: any) => (
                  <div key={l.id} className="border rounded-lg p-3 hover:shadow-sm transition">
                    <div className="h-24 bg-gray-200 rounded overflow-hidden mb-3">{l.primary_image ? <img src={l.primary_image} alt={l.title} className="w-full h-full object-cover" /> : <div className="w-full h-full flex items-center justify-center text-gray-400"><List size={24} /></div>}</div>
                    <h4 className="font-semibold text-gray-900 text-sm">{l.title}</h4>
                    <p className="text-gray-500 text-xs">₹{l.price} / {l.condition}</p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
