import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { listingAPI, transactionAPI, messageAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { List, MessageCircle, ArrowLeft } from 'lucide-react';

export default function ListingDetail() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [listing, setListing] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [msgLoading, setMsgLoading] = useState(false);

  useEffect(() => {
    listingAPI
      .get(Number(id))
      .then((r) => { setListing(r.data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [id]);

  const requestTransaction = async () => {
    if (!user) return navigate('/login');
    try {
      await transactionAPI.create({ listing_id: listing.id });
      navigate('/transactions');
    } catch (err: any) {
      if (err.response?.status === 403 && /not verified/i.test(err.response?.data?.detail || '')) {
        navigate('/verify');
        return;
      }
      alert(err.response?.data?.detail || 'Request failed');
    }
  };

  const messageOwner = async () => {
    if (!user) return navigate('/login');
    setMsgLoading(true);
    try {
      const res = await messageAPI.createConversation(
        listing.owner_id,
        listing.id,
        listing.title,
      );
      navigate(`/messages?conv=${res.data.id}`);
    } catch (err: any) {
      alert(err.response?.data?.detail || 'Could not start conversation');
    } finally {
      setMsgLoading(false);
    }
  };

  if (loading) return <div className="text-center py-20 text-gray-500">Loading...</div>;
  if (!listing) return <div className="text-center py-20 text-gray-500">Listing not found.</div>;

  const isOwner = user?.id === listing.owner_id;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-5xl mx-auto">
        {/* Breadcrumb */}
        <nav className="mb-6 flex gap-1 items-center">
          <Link
            to="/marketplace"
            className="text-sm text-gray-500 hover:text-primary-600 flex items-center gap-1"
          >
            <ArrowLeft size={14} /> Browse Listings
          </Link>
          <span className="text-xs text-gray-400 mx-1">/</span>
          <span className="text-sm text-gray-900 truncate">{listing.title}</span>
        </nav>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Image */}
          <div className="h-80 bg-gray-200 rounded-xl overflow-hidden relative">
            {listing.primary_image ? (
              <img
                src={listing.primary_image}
                alt={listing.title}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-gray-400">
                <List size={48} />
              </div>
            )}
            {listing.price === 0 && (
              <div className="absolute top-4 left-4 bg-green-600 text-white text-xs px-2 py-1 rounded">
                Free Borrowing
              </div>
            )}
          </div>

          {/* Details */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{listing.title}</h1>
              <p className="text-gray-600 mt-2">{listing.description}</p>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div className="bg-white p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-medium">Price</p>
                <p className="text-lg font-bold">
                  {listing.price === 0 ? 'Free' : '₹' + listing.price}
                </p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-medium">Condition</p>
                <p className="text-lg font-bold">{listing.condition}</p>
              </div>
              <div className="bg-white p-4 rounded-lg border border-gray-100">
                <p className="text-xs text-gray-500 uppercase font-medium">Deposit</p>
                <p className="text-lg font-bold">
                  {listing.security_deposit === 0 ? 'None' : '₹' + listing.security_deposit}
                </p>
              </div>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-100">
              <p className="text-xs text-gray-500 uppercase font-medium">Location / Block</p>
              <p className="text-gray-900">{listing.hostel_block || 'Not specified'}</p>
            </div>

            <div className="bg-white p-4 rounded-lg border border-gray-100 flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500 uppercase font-medium">Listed by</p>
                <p className="text-gray-900 font-semibold">{listing.owner_name}</p>
              </div>
              {listing.owner_rating > 0 && (
                <div className="text-right">
                  <p className="text-xs text-gray-500">Rating</p>
                  <p className="font-bold text-yellow-600">★ {listing.owner_rating?.toFixed(1)}</p>
                </div>
              )}
            </div>

            {/* Action buttons — only for non-owners */}
            {!isOwner && (
              <div className="space-y-3">
                <button
                  onClick={requestTransaction}
                  disabled={!listing.is_available}
                  className={`w-full py-4 rounded-lg font-semibold transition ${
                    !listing.is_available
                      ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      : 'bg-primary-600 text-white hover:bg-primary-700'
                  }`}
                >
                  {!listing.is_available
                    ? 'Currently unavailable'
                    : !user
                      ? 'Log in to request'
                      : listing.price === 0
                        ? 'Request to Borrow'
                        : 'Request to Rent'}
                </button>

                <button
                  onClick={messageOwner}
                  disabled={msgLoading || !user}
                  className="w-full py-3 rounded-lg font-semibold border-2 border-primary-600 text-primary-600 hover:bg-primary-50 transition flex items-center justify-center gap-2 disabled:opacity-50"
                >
                  <MessageCircle size={18} />
                  {msgLoading ? 'Opening chat…' : 'Message Owner'}
                </button>
              </div>
            )}

            {isOwner && (
              <div className="p-4 bg-primary-50 border border-primary-200 rounded-lg text-sm text-primary-700">
                This is your listing. Check <Link to="/transactions" className="font-semibold underline">Transactions</Link> to see incoming requests.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
