import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import {
  Bell,
  Boxes,
  ChevronDown,
  CircleUserRound,
  Compass,
  LayoutDashboard,
  LogOut,
  Menu,
  MessageCircle,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import { notificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const primaryLinks = [
  { to: '/marketplace', label: 'Explore', icon: Compass },
  { to: '/wanted-requests', label: 'Requests', icon: ShoppingBag },
];

export default function Navbar({ isAuthenticated }: { isAuthenticated: boolean }) {
  const { user, logout } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  useEffect(() => {
    if (!isAuthenticated) {
      setUnreadCount(0);
      return;
    }

    notificationAPI.unreadCount()
      .then(({ data }) => setUnreadCount(data.unread_count))
      .catch(() => setUnreadCount(0));
  }, [isAuthenticated]);

  const navClass = ({ isActive }: { isActive: boolean }) =>
    `inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-primary-50 text-primary-800' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950'
    }`;

  const closeMobile = () => setMobileOpen(false);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/90 backdrop-blur-xl">
      <nav className="mx-auto flex h-[72px] max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8" aria-label="Main navigation">
        <Link to="/" className="flex items-center gap-3" onClick={closeMobile}>
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary-500 to-primary-800 text-white shadow-lg shadow-primary-700/20">
            <Boxes size={21} strokeWidth={2.5} />
          </span>
          <span>
            <span className="block text-lg font-extrabold leading-tight tracking-tight text-slate-950">ShareKaro</span>
            <span className="hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-slate-400 sm:block">Campus, shared</span>
          </span>
        </Link>

        <div className="hidden items-center gap-1 md:flex">
          <NavLink to="/" end className={navClass}>Home</NavLink>
          {primaryLinks.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={navClass}>
              <Icon size={16} /> {label}
            </NavLink>
          ))}
          {isAuthenticated && (
            <>
              <NavLink to="/transactions" className={navClass}>Borrowing</NavLink>
              <NavLink to="/messages" className={navClass}>
                <MessageCircle size={16} /> Messages
              </NavLink>
            </>
          )}
        </div>

        <div className="hidden items-center gap-2 md:flex">
          {isAuthenticated && user ? (
            <>
              <NavLink to="/notifications" aria-label="Notifications" className="relative rounded-full p-2.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900">
                <Bell size={19} />
                {unreadCount > 0 && <span className="absolute right-1 top-1 h-2.5 w-2.5 rounded-full border-2 border-white bg-orange-500" />}
              </NavLink>
              {user.role === 'admin' && <NavLink to="/admin" className={navClass}>Admin</NavLink>}
              <NavLink to="/profile" className="inline-flex items-center gap-2 rounded-full border border-slate-200 py-1.5 pl-1.5 pr-3 text-sm font-semibold text-slate-700 transition hover:border-primary-200 hover:bg-primary-50">
                <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-100 text-primary-800">
                  <CircleUserRound size={17} />
                </span>
                <span className="max-w-28 truncate">{user.full_name.split(' ')[0]}</span>
                <ChevronDown size={14} className="text-slate-400" />
              </NavLink>
              <Link to="/listings/create" className="inline-flex items-center gap-2 rounded-full bg-primary-700 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800">
                <Plus size={17} /> List an item
              </Link>
              <button onClick={logout} aria-label="Log out" className="rounded-full p-2.5 text-slate-500 transition hover:bg-red-50 hover:text-red-600">
                <LogOut size={18} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-full px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100">Sign in</Link>
              <Link to="/register" className="rounded-full bg-primary-700 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-primary-800">Join campus</Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((open) => !open)}
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          aria-expanded={mobileOpen}
          className="rounded-xl p-2 text-slate-700 transition hover:bg-slate-100 md:hidden"
        >
          {mobileOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {mobileOpen && (
        <div className="border-t border-slate-100 bg-white px-4 pb-5 pt-3 shadow-lg md:hidden">
          <div className="mx-auto flex max-w-7xl flex-col gap-1">
            <NavLink to="/" end className={navClass} onClick={closeMobile}>
              <LayoutDashboard size={17} /> Home
            </NavLink>
            {primaryLinks.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} className={navClass} onClick={closeMobile}>
                <Icon size={17} /> {label}
              </NavLink>
            ))}
            {isAuthenticated && (
              <>
                <NavLink to="/transactions" className={navClass} onClick={closeMobile}>Borrowing</NavLink>
                <NavLink to="/messages" className={navClass} onClick={closeMobile}><MessageCircle size={17} /> Messages</NavLink>
                <NavLink to="/notifications" className={navClass} onClick={closeMobile}><Bell size={17} /> Notifications</NavLink>
                <NavLink to="/profile" className={navClass} onClick={closeMobile}><CircleUserRound size={17} /> Profile</NavLink>
                {user?.role === 'admin' && <NavLink to="/admin" className={navClass} onClick={closeMobile}>Admin dashboard</NavLink>}
                <button onClick={logout} className="mt-2 inline-flex items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold text-red-600 hover:bg-red-50">
                  <LogOut size={17} /> Log out
                </button>
              </>
            )}
            {!isAuthenticated && (
              <div className="mt-3 grid grid-cols-2 gap-3">
                <Link to="/login" onClick={closeMobile} className="rounded-xl border border-slate-200 py-3 text-center text-sm font-semibold text-slate-700">Sign in</Link>
                <Link to="/register" onClick={closeMobile} className="rounded-xl bg-primary-700 py-3 text-center text-sm font-bold text-white">Create account</Link>
              </div>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
