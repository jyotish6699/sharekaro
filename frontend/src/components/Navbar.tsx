import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {

  Home,
  Search,
  User,
  LogOut,

  Plus,
  Bell,
  ShoppingCart,
} from 'lucide-react';

export default function Navbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
  };

  return (
    <nav className="bg-white border-b border-gray-200 sticky z-50 top-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <div className="flex items-center gap-2">
            <div className="bg-primary-600 p-2 rounded-lg">
              <span className="text-white font-bold text-lg">S</span>
            </div>
            <Link to="/" className="font-bold text-xl text-gray-900 tracking-tight">
              ShareKaro
            </Link>
          </div>

          <div className="hidden md:flex items-center gap-6">
            <Link to="/" className="text-gray-700 hover:text-primary-600 flex items-center gap-2">
              <Home size={18} /> Home
            </Link>
            <Link to="/marketplace" className="text-gray-700 hover:text-primary-600 flex items-center gap-2">
              <Search size={18} /> Marketplace
            </Link>
            <Link to="/wanted-requests" className="text-gray-700 hover:text-primary-600 flex items-center gap-2">
              <ShoppingCart size={18} /> Requests
            </Link>
            {isAuthenticated && (
              <>
                <Link to="/listings/create" className="text-gray-700 hover:text-primary-600 flex items-center gap-2">
                  <Plus size={18} /> List Item
                </Link>
                <Link to="/profile" className="text-gray-700 hover:text-primary-600 flex items-center gap-2">
                  <User size={18} /> Profile
                </Link>
                <Link to="/messages" className="text-gray-700 hover:text-primary-600 flex items-center gap-2 relative">
                  <Bell size={18} /> Messages
                </Link>
                <button onClick={handleLogout} className="text-gray-700 hover:text-red-600 flex items-center gap-2">
                  <LogOut size={18} /> Logout
                </button>
              </>
            )}
            {!isAuthenticated && (
              <Link to="/login" className="rounded-lg bg-primary-600 px-4 py-2 font-semibold text-white transition hover:bg-primary-700">
                Log in
              </Link>
            )}
          </div>

          <div className="md:hidden flex items-center gap-2">
            <button onClick={isAuthenticated ? handleLogout : () => navigate('/login')} className="text-gray-700 hover:text-primary-600">
              {isAuthenticated ? 'Logout' : 'Login'}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
