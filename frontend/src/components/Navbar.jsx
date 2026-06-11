import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import Button from './Button';
import NotificationCenter from './social/NotificationCenter';

const navLinkClass = ({ isActive }) =>
  `px-4 py-2 rounded-xl font-semibold transition-all ${
    isActive
      ? 'bg-primary/20 text-primary border border-primary/30'
      : 'text-text/70 hover:text-text hover:bg-white/5'
  }`;

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
    setMenuOpen(false);
  };

  if (!isAuthenticated) return null;

  const links = [
    { to: '/dashboard', label: 'Dashboard' },
    { to: '/worlds', label: 'Worlds' },
    { to: '/achievements', label: 'Achievements' },
    { to: '/friends', label: 'Friends' },
    { to: '/leaderboards', label: 'Rankings' },
    { to: '/profile', label: 'Profile' },
    { to: '/settings', label: 'Settings' },
    ...(user?.role === 'ADMIN' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  return (
    <nav className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4">
        <Link to="/dashboard" className="flex items-center gap-2 group">
          <span className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-primary to-secondary text-xl shadow-lg shadow-primary/30 transition-transform group-hover:scale-110">
            ✏️
          </span>
          <span className="font-display text-xl font-bold text-gradient hidden sm:block">
            SketchQuest
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} className={navLinkClass}>
              {link.label}
            </NavLink>
          ))}
          <NotificationCenter />
          <Button variant="ghost" size="sm" onClick={handleLogout}>
            Logout
          </Button>
        </div>

        <button
          type="button"
          className="md:hidden flex flex-col gap-1.5 p-2"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle menu"
        >
          <span
            className={`block h-0.5 w-6 bg-text transition-transform ${menuOpen ? 'rotate-45 translate-y-2' : ''}`}
          />
          <span className={`block h-0.5 w-6 bg-text ${menuOpen ? 'opacity-0' : ''}`} />
          <span
            className={`block h-0.5 w-6 bg-text transition-transform ${menuOpen ? '-rotate-45 -translate-y-2' : ''}`}
          />
        </button>
      </div>

      {menuOpen ? (
        <div className="md:hidden border-t border-white/5 bg-card/95 px-4 py-4 flex flex-col gap-2 animate-slide-up">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              className={navLinkClass}
              onClick={() => setMenuOpen(false)}
            >
              {link.label}
            </NavLink>
          ))}
          <div className="flex items-center justify-between pt-2 border-t border-white/5">
            <div className="flex items-center gap-3">
              <img
                src={user?.avatar}
                alt=""
                className="h-10 w-10 rounded-full border-2 border-primary/50"
              />
              <span className="font-semibold">{user?.username}</span>
            </div>
            <NotificationCenter />
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="mt-2">
            Logout
          </Button>
        </div>
      ) : null}
    </nav>
  );
}
