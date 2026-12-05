import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { categoryAPI, listingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Plus, Image } from 'lucide-react';

export default function CreateListing() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [cats, setCats] = useState<any[]>([]);
  const [f, setF] = useState({t:'',d:'',c:'',p:'',sd:'',cond:'good',hb:''});
  const [imgs, setImgs] = useState<File[]>([]);
  const [load, setLoad] = useState(false);
  const [err, setErr] = useState('');

  useEffect(() => {
    categoryAPI.list()
      .then(r => setCats(r.data))
      .catch(() => setErr('Unable to load categories. Make sure the backend server is running on port 8000.'));
  }, []);

  const onImg = (e: React.ChangeEvent<HTMLInputElement>) => setImgs(p => [...p, ...Array.from(e.target.files || [])]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setLoad(true);
    try {
      const fd = new FormData();
      fd.append('title', f.t);
      fd.append('description', f.d);
      fd.append('category_id', f.c);
      fd.append('price', f.p || '0');
      fd.append('security_deposit', f.sd || '0');
      fd.append('condition', f.cond);
      if (f.hb) fd.append('hostel_block', f.hb);
      imgs.forEach(i => fd.append('files', i));
      await listingAPI.create(fd);
      navigate('/dashboard');
    } catch (e: any) { setErr(e.response?.data?.detail || 'Unable to create the listing. Check that the backend is running and you are signed in.'); }
    finally { setLoad(false); }
  };

  if (!user) return <div className="text-center py-20">Please log in.</div>;

  return (
    <div className="min-h-screen bg-gradient-to-b from-primary-50 to-gray-50 p-4 py-10">
      <div className="max-w-2xl mx-auto">
        <div className="mb-6"><p className="text-sm font-semibold uppercase tracking-wider text-primary-600">Share with LPU</p><h1 className="text-3xl font-bold text-gray-900">List an item</h1><p className="text-gray-600 mt-1">Help another student borrow what they need.</p></div>
        {err && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2"><Image size={16} /> {err}</div>}
        <form onSubmit={onSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-white shadow-xl shadow-gray-200/60 space-y-6">
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Title</label><input type="text" value={f.t} onChange={e => setF({...f, t: e.target.value})} placeholder="e.g. Calculus Textbook" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Description</label><textarea value={f.d} onChange={e => setF({...f, d: e.target.value})} placeholder="Describe the item..." rows={4} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Category</label><select value={f.c} onChange={e => setF({...f, c: e.target.value})} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white" required><option value="">Select category</option>{cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Price (₹)</label><div className="relative"><span className="absolute left-3 top-3 text-gray-400">₹</span><input type="number" inputMode="decimal" min="0" value={f.p} onChange={e => setF({...f, p: e.target.value})} placeholder="Type 0 for free" className="number-input w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div><p className="text-xs text-gray-500 mt-1">Type any amount with your keyboard. 0 = free borrowing.</p></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Security Deposit (₹)</label><div className="relative"><span className="absolute left-3 top-3 text-gray-400">₹</span><input type="number" inputMode="decimal" min="0" value={f.sd} onChange={e => setF({...f, sd: e.target.value})} placeholder="Type 0 if none" className="number-input w-full pl-8 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div><p className="text-xs text-gray-500 mt-1">Optional</p></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Condition</label><select value={f.cond} onChange={e => setF({...f, cond: e.target.value})} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none bg-white"><option value="good">Good</option><option value="fair">Fair</option><option value="excellent">Excellent</option><option value="new">Like New</option></select></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Hostel / Block</label><input type="text" value={f.hb} onChange={e => setF({...f, hb: e.target.value})} placeholder="Block A" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
          <div><label className="block text-sm font-medium text-gray-700 mb-2">Images</label><input type="file" accept="image/*" multiple onChange={onImg} className="w-full border-2 border-dashed border-gray-300 rounded-lg p-4 text-center hover:border-primary-500" /><p className="text-xs text-gray-500 mt-1">{imgs.length} selected</p></div>
          <button type="submit" disabled={load} className="w-full bg-primary-600 text-white py-4 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 transition flex items-center justify-center gap-2"><Plus size={20} /> {load ? 'Creating...' : 'Create Listing'}</button>
        </form>
      </div>
    </div>
  );
}
