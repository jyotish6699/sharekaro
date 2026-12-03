import { useEffect, useState } from 'react';
import { wantedRequestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { List, Plus, Search } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function WantedRequests() {
  const { user } = useAuth();
  const [reqs, setReqs] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => { load(); }, []);

  const load = async () => {
    setLoading(true);
    try { setReqs((await wantedRequestAPI.list()).data); } catch {}
    setLoading(false);
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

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
          <input type="text" placeholder="Search requests..." className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none mb-6" />
        </div>

        {loading && <div className="text-center py-8 text-gray-500">Loading...</div>}
        {!loading && reqs.length === 0 && <div className="text-center py-16"><div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4"><List size={32} className="text-gray-400" /></div><p className="text-gray-500">No requests yet.</p></div>}
        {!loading && reqs.length > 0 && (
          <div className="grid sm:grid-cols-2 gap-6">
            {reqs.map((r: any) => (
              <div key={r.id} className="bg-white rounded-xl border border-gray-100 shadow-sm p-4 hover:shadow-sm transition">
                <h3 className="font-bold text-gray-900">{r.title}</h3>
                <p className="text-gray-600 text-sm mt-1">{r.description}</p>
                <div className="mt-4 flex justify-between items-start text-sm">
                  <span className="text-gray-500">Max: ₹{r.max_budget || 'any'}</span>
                  <span className="text-gray-500">{r.required_duration || ''}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}