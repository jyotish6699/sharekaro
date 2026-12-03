import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { listingAPI, transactionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { List } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    listingAPI.get(Number(id)).then(r => { setListing(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, [id]);

  const requestTransaction = async () => {
    if (!user) return navigate('/login');
    try {
      await transactionAPI.create({ listing_id: listing.id });
      navigate('/transactions');
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Request failed');
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>;
  if (!listing) return <div className="text-center py-20 text-gray-500">Listing not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        <nav className="mb-6 flex gap-1">
          <Link to="/marketplace" className="text-sm text-gray-500 hover:text-primary-600 flex items-center gap-1"><List size={14} className="shrink-0" /> Browse Listings</Link>
          <span className="text-xs text-gray-400">/</span>
          <span className="text-sm text-gray-900">{listing.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8">
          <div className="h-80 bg-gray-200 rounded-xl overflow-hidden relative">
            {listing.primary_image ? (
              <img src={listing.primary_image} alt={listing.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400"><List size={48} /></div>
            )}
            {listing.price === 0 && (
              <div className="absolute top-4 left-4 bg-green-600 text-white text-xs px-2 py-1 rounded">Free Borrowing</div>
            )}
          </div>

          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{listing.title}</h1>
              <p className="text-gray-600 mt-2">{listing.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-medium">Price</p>
                <p className="text-lg font-bold">{listing.price === 0 ? 'Free' : '₹' + listing.price}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-medium">Condition</p>
                <p className="text-lg font-bold">{listing.condition}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-medium">Security Deposit</p>
                <p className="text-lg font-bold">{listing.security_deposit === 0 ? 'None' : '₹' + listing.security_deposit}</p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-100">
              <p className="text-xs text-gray-500 uppercase font-medium">Location</p>
              <p className="text-gray-900">{listing.hostel_block || 'Not specified'}</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-100">
              <p className="text-xs text-gray-500 uppercase font-medium">Owner</p>
              <p className="text-gray-900">{listing.owner_name}</p>
            </div>

            <button onClick={requestTransaction} disabled={!user || !listing.is_available} className={`w-full py-4 rounded-lg font-semibold transition ${!user || !listing.is_available ? 'bg-gray-300 text-gray-500 cursor-not-allowed' : 'bg-primary-600 text-white hover:bg-primary-700'}`}>
              {listing.price === 0 ? 'Request to Borrow' : 'Request to Rent'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
