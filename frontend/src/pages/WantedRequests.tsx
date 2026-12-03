import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage, messageAPI, wantedRequestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { List, MessageCircle, Plus, Search } from 'lucide-react';
import type { WantedRequest } from '../types';

const PAGE_SIZE = 50;

export default function WantedRequests() {
  const { user } = useAuth();
  const [reqs, setReqs] = useState<WantedRequest[]>([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(false);
  const [error, setError] = useState('');
  const [contactingId, setContactingId] = useState<number | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const requestSequence = useRef(0);

  const loadRequests = useCallback(async (skip = 0) => {
    const sequence = ++requestSequence.current;
    if (skip === 0) {
      setLoading(true);
      setLoadingMore(false);
    } else {
      setLoadingMore(true);
    }
    setError('');
    try {
      const { data } = await wantedRequestAPI.list({ skip, limit: PAGE_SIZE });
      if (sequence !== requestSequence.current) return;
      setReqs((current) => skip === 0 ? data : [...current, ...data]);
      setHasMore(data.length === PAGE_SIZE);
    } catch (loadError) {
      if (sequence === requestSequence.current) {
        setError(getErrorMessage(loadError, 'Wanted requests could not be loaded.'));
      }
    } finally {
      if (sequence === requestSequence.current) {
        if (skip === 0) setLoading(false);
        else setLoadingMore(false);
      }
    }
  }, []);

  useEffect(() => {
    void loadRequests();
  }, [loadRequests]);

  const filteredRequests = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return needle ? reqs.filter((request) => `${request.title} ${request.description}`.toLowerCase().includes(needle)) : reqs;
  }, [query, reqs]);

  const contactRequester = async (requesterId: number) => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    setContactingId(requesterId);
    setError('');
    try {
      const { data } = await messageAPI.createConversation(requesterId);
      navigate(`/messages?conversation=${data.id}`);
    } catch (contactError) {
      setError(getErrorMessage(contactError, 'Could not start a conversation.'));
    } finally {
      setContactingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-6 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Wanted Requests</h1>
            <p className="text-gray-600">Items other students are looking for</p>
          </div>
          <Link to="/wanted-requests/create" className="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-primary-700 flex items-center gap-2"><Plus size={18} /> Create Request</Link>
        </div>

        <div className="relative">
          <Search size={18} className="absolute left-3 top-3 text-gray-400" />
          <input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search requests..." className="mb-6 w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 outline-none focus:border-primary-500 focus:ring-2 focus:ring-primary-100" />
        </div>

        {error && <div role="alert" className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}
        {!loading && filteredRequests.length === 0 && <div className="text-center py-16"><div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><List size={32} className="text-gray-400" /></div><p className="text-gray-500">{reqs.length ? 'No requests match your search.' : 'No requests yet.'}</p>{!reqs.length && <Link to="/wanted-requests/create" className="mt-4 inline-flex rounded-xl bg-primary-700 px-5 py-3 font-bold text-white">Post a wanted request</Link>}</div>}
        {!loading && filteredRequests.length > 0 && (
          <>
            <div className="grid sm:grid-cols-2 gap-6">
              {filteredRequests.map((r) => (
                <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-sm transition">
                  <h3 className="font-bold text-gray-900">{r.title}</h3>
                  <p className="text-gray-600 text-sm mt-1">{r.description}</p>
                  <div className="mt-4 flex justify-between items-start text-sm">
                    <span className="text-gray-500">Max: ₹{r.max_budget || 'any'}</span>
                    <span className="text-gray-500">{r.required_duration || ''}</span>
                  </div>
                  {r.requester_id !== user?.id && <button type="button" onClick={() => contactRequester(r.requester_id)} disabled={contactingId === r.requester_id} className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-primary-50 px-4 py-2.5 text-sm font-bold text-primary-800 hover:bg-primary-100 disabled:opacity-50"><MessageCircle size={16} /> {contactingId === r.requester_id ? 'Opening…' : user ? 'I can help' : 'Sign in to contact'}</button>}
                </div>
              ))}
            </div>
            {hasMore && (
              <div className="mt-8 text-center">
                <button type="button" onClick={() => void loadRequests(reqs.length)} disabled={loadingMore} className="rounded-xl border border-slate-300 bg-white px-6 py-3 text-sm font-bold text-slate-700 transition hover:border-primary-300 hover:bg-primary-50 disabled:opacity-60">
                  {loadingMore ? 'Loading more…' : 'Load more requests'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}