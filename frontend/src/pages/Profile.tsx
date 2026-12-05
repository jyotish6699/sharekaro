import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { userAPI } from '../services/api';
import { User, Image as ImgIcon } from 'lucide-react';

export default function Profile() {
  const { setUser } = useAuth();
  const [p, setP] = useState<any>(null);
  const [load, setLoad] = useState(true);
  const [edit, setEdit] = useState(false);
  const [f, setF] = useState({fn:'',ph:'',dept:'',course:'',hb:''});
  const [err, setErr] = useState('');
  const [sl, setSL] = useState(false);

  useEffect(() => {
    userAPI.getProfile().then(r => { setP(r.data); setF({fn:r.data.full_name||'',ph:r.data.phone||'',dept:r.data.department||'',course:r.data.course||'',hb:r.data.hostel_block||''}); setLoad(false); }).catch(() => setLoad(false));
  }, []);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr('');
    setSL(true);
    try {
      const res = await userAPI.updateProfile({full_name: f.fn, phone: f.ph, department: f.dept, course: f.course, hostel_block: f.hb});
      setUser(res.data);
      setP(res.data);
      setEdit(false);
    } catch (err: any) { setErr(err.response?.data?.detail || 'Failed.'); }
    finally { setSL(false); }
  };

  if (load || !p) return <div className="text-center py-20 text-gray-500">Loading...</div>;

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-3xl mx-auto">
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">My Profile</h1>
            <p className="text-gray-600">Manage your account</p>
          </div>
          <button onClick={() => setEdit(!edit)} className="bg-primary-600 text-white px-5 py-2.5 rounded-lg font-semibold hover:bg-primary-700 flex items-center gap-2">{edit ? 'Cancel' : 'Edit Profile'}</button>
        </div>

        <div className="bg-white rounded-xl border border-gray-100 shadow-sm overflow-hidden p-8">
          <div className="flex flex-col sm:flex-row gap-8 items-start sm:items-center">
            <div className="w-24 h-24 bg-gray-200 rounded-full flex items-center justify-center flex-shrink-0 overflow-hidden"><ImgIcon size={48} className="text-gray-400" /></div>
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2"><h2 className="text-2xl font-bold text-gray-900">{p.full_name}</h2>{p.is_verified && <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">Verified</span>}</div>
              <p className="text-gray-600">{p.email}</p>
              <p className="text-gray-500 text-sm">{p.department} • {p.course}</p>
              {p.hostel_block && <p className="text-gray-500 text-sm">{p.hostel_block}</p>}
            </div>
            <div className="text-right"><div className="text-2xl font-bold text-gray-900">{p.average_rating?.toFixed(1) || '0.0'}</div><p className="text-gray-500 text-sm">Rating</p></div>
          </div>
          <div className="grid grid-cols-3 gap-6 mt-8 pt-8 border-t border-gray-100">
            <div className="text-center"><div className="text-lg font-bold">{p.completed_transactions}</div><div className="text-gray-500 text-sm">Transactions</div></div>
            <div className="text-center"><div className="text-lg font-bold">{p.active_listings}</div><div className="text-gray-500 text-sm">Listings</div></div>
            <div className="text-center"><div className="text-lg font-bold">{p.role}</div><div className="text-gray-500 text-sm">Role</div></div>
          </div>
        </div>

        {edit && (
          <div className="mt-8 bg-white p-8 rounded-xl border border-gray-100 shadow-sm">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Edit Profile</h3>
            {err && <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2"><User size={16} /> {err}</div>}
            <form onSubmit={save} className="space-y-4">
              <div className="grid md:grid-cols-2 gap-6">
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label><input type="text" value={f.fn} onChange={e => setF({...f, fn: e.target.value})} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" required /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Phone</label><input type="text" value={f.ph} onChange={e => setF({...f, ph: e.target.value})} placeholder="+91 XXXXX XXXXX" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
              </div>
              <div className="grid md:grid-cols-2 gap-6">
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Department</label><input type="text" value={f.dept} onChange={e => setF({...f, dept: e.target.value})} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-2">Course</label><input type="text" value={f.course} onChange={e => setF({...f, course: e.target.value})} className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
              </div>
              <div><label className="block text-sm font-medium text-gray-700 mb-2">Hostel / Block</label><input type="text" value={f.hb} onChange={e => setF({...f, hb: e.target.value})} placeholder="Block A" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 outline-none" /></div>
              <button type="submit" disabled={sl} className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 transition">{sl ? 'Saving...' : 'Save Changes'}</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
