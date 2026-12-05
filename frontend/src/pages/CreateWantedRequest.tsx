import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryAPI, wantedRequestAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { List, Plus } from 'lucide-react';

export default function CreateWantedRequest() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cats, setCats] = useState<any[]>([]);
  const [f, setF] = useState({t:'',d:'',c:'',mb:'',rd:''});
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => { categoryAPI.list().then(r => setCats(r.data)).catch(() => {}); }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoad(true);
    try {
      await wantedRequestAPI.create({title: f.t, description: f.d, category_id: Number(f.c), max_budget: f.mb ? Number(f.mb) : undefined, required_duration: f.rd});
      navigate('/wanted-requests');
    } catch (e: any) { setErr(e.response?.data?.detail || 'Failed.'); }
    finally { setLoad(false); }
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-xl mx-auto">
        <div className="mb-6"><h1 className="text-2xl font-bold text-gray-900">Create Request</h1><p className="text-gray-600">Request an item you need</p></div>
        {err && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2"><List size={16} /> {err}</div>}
        <form onSubmit={onSubmit} className="bg-white p-8 rounded-xl border border-gray-100 shadow-sm space-y-6">
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Title</label><input type="text" value={f.t} onChange={e => setF({...f, t: e.target.value})} placeholder="e.g. Laptop for project" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Description</label><textarea value={f.d} onChange={e => setF({...f, d: e.target.value})} placeholder="What do you need?" rows={4} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Category</label><select value={f.c} onChange={e => setF({...f, c: e.target.value})} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white" required><option value="">Select category</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Max Budget (₹)</label><input type="number" inputMode="decimal" min="0" value={f.mb} onChange={e => setF({...f, mb: e.target.value})} placeholder="Type an amount, e.g. 500" className="number-input w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Required Duration</label><input type="text" value={f.rd} onChange={e => setF({...f, rd: e.target.value})} placeholder="e.g. 2 weeks" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <button type="submit" disabled={load} className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 transition flex items-center justify-center gap-2"><Plus size={20} /> {load ? 'Creating...' : 'Create Request'}</button>
        </form>
      </div>
    </div>
  );
}
