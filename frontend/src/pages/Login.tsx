import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authAPI } from '../services/api';
import { Mail, Lock, AlertCircle } from 'lucide-react';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await authAPI.login({ email, password });
      localStorage.setItem('token', res.data.access_token);
      const me = await authAPI.getMe();
      const user = me.data;
      localStorage.setItem('user', JSON.stringify(user));
      login(res.data.access_token, user);
      navigate('/dashboard');
    } catch (err: any) {
      if (!err.response) {
        setError('Cannot connect to the backend. Start it on http://localhost:8000, then try again.');
      } else {
        setError(err.response.data?.detail || 'Login failed. Please check your email and password.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center px-4 py-16 relative"
      style={{
        backgroundImage: `url('https://upload.wikimedia.org/wikipedia/commons/thumb/b/b0/Lovely_Professional_University%2C_Phagwara.jpg/1280px-Lovely_Professional_University%2C_Phagwara.jpg')`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      <div className="absolute inset-0 bg-black/55" />
      <div className="max-w-md w-full bg-white/95 backdrop-blur p-8 rounded-2xl shadow-2xl border border-white relative z-10">
        <div className="text-center mb-8">
          {/* LPU branding */}
          <div className="flex items-center justify-center gap-2 mb-3">
            <span className="text-3xl">🎓</span>
            <div className="text-left">
              <span className="block text-[10px] font-bold tracking-widest text-primary-600 uppercase">Lovely Professional University</span>
              <span className="block text-xl font-black text-gray-900 leading-none">ShareKaro</span>
            </div>
          </div>
          <div className="bg-primary-600 w-14 h-14 rounded-xl flex items-center justify-center mx-auto mb-4 shadow-md">
            <Mail size={26} className="text-white" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900">Welcome back</h2>
          <p className="text-gray-500 text-sm">Sign in to your ShareKaro account</p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm flex items-center gap-2">
            <AlertCircle size={16} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email Address
            </label>
            <div className="relative">
              <Mail size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="student@lpu.edu.in"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Password
            </label>
            <div className="relative">
              <Lock size={18} className="absolute left-3 top-3 text-gray-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none transition"
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-primary-600 text-white py-3 rounded-lg font-semibold hover:bg-primary-700 disabled:opacity-50 transition"
          >
            {loading ? 'Signing in...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-8 text-center text-sm text-gray-600">
          Don&#39;t have an account?{' '}
          <Link to="/register" className="text-primary-600 font-semibold hover:underline">
            Sign up
          </Link>
        </p>

        <div className="mt-8 text-center text-xs text-gray-400">
          Demo accounts: student1@lpu.edu.in / password123<br />
          Admin: admin@sharekaro.local / admin123
        </div>
      </div>
    </div>
  );
}
