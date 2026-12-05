import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { authAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, User as UserIcon, AlertCircle } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({email:'',password:'',full_name:'',student_id:'',department:'',course:'',hostel_block:'',phone:''});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await authAPI.register(form);
      const tokenResponse = await authAPI.login({ email: form.email, password: form.password });
      const profileResponse = await authAPI.getMe();
      login(tokenResponse.data.access_token, profileResponse.data);
      navigate('/dashboard');
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Unable to reach the server. Start the backend at http://localhost:8000 and try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-12 relative"
      style={{
        backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Lovely_Professional_University%2C_Phagwara.jpg/1280px-Lovely_Professional_University%2C_Phagwara.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/55" />
      <div className="max-w-md w-full bg-white/95 backdrop-blur p-8 sm:p-10 rounded-2xl shadow-2xl border border-white relative z-10">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-3xl">🎓</span>
            <div className="text-left">
              <span className="block text-[10px] font-bold tracking-widest text-primary-600 uppercase">Lovely Professional University</span>
              <span className="block text-xl font-black text-gray-900 leading-none">ShareKaro</span>
            </div>
          </div>
          <div className="bg-primary-600 w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md"><UserIcon size={26} className="text-white" /></div>
          <h2 className="text-2xl font-bold text-gray-900">Create Account</h2>
          <p className="text-gray-500 text-sm">Join LPU's trusted borrowing community</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <div className="relative">
              <UserIcon size={18} className="absolute left-3 top-3 text-gray-400" />
              <input type="text" value={form.full_name} onChange={(e) => setForm({...form, full_name: e.target.value})} placeholder="Rahul Sharma" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Email (LPU)</label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
              <input type="email" value={form.email} onChange={(e) => setForm({...form, email: e.target.value})} placeholder="12345678@lpu.edu.in" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
            </div>
            <p className="text-xs text-gray-400 mt-1">Must be your @lpu.edu.in email</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">LPU Registration ID</label>
            <input type="text" value={form.student_id} onChange={(e) => setForm({...form, student_id: e.target.value})} placeholder="e.g. 12345678 (8 digits)" pattern="\d{8}" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required />
            <p className="text-xs text-gray-400 mt-1">Your 8-digit LPU registration number</p>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Password</label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
              <input type="password" value={form.password} onChange={(e) => setForm({...form, password: e.target.value})} placeholder="••••••••" className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" required minLength={6} />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
            <input type="text" value={form.department} onChange={(e) => setForm({...form, department: e.target.value})} placeholder="Computer Science" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
              <input type="text" value={form.course} onChange={(e) => setForm({...form, course: e.target.value})} placeholder="B.Tech CSE" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Hostel / Block</label>
              <input type="text" value={form.hostel_block} onChange={(e) => setForm({...form, hostel_block: e.target.value})} placeholder="Block A" className="w-full pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none" />
            </div>
          </div>

          <button type="submit" disabled={loading} className="w-full bg-primary-600 text-white py-3 rounded-xl font-semibold shadow-lg shadow-primary-200 hover:bg-primary-700 hover:-translate-y-0.5 disabled:opacity-50 transition">
            {loading ? 'Creating account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-600">
          Already have an account?{' '}
          <Link to="/login" className="text-primary-600 font-semibold hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
