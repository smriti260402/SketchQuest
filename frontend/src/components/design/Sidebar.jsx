import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Home,
  Map,
  Calendar,
  Users,
  Trophy,
  BarChart3,
  Gift,
  User,
  Settings,
  ChevronLeft,
  ChevronRight,
  Shield,
  LogOut,
} from 'lucide-react';
import Logo from './Logo';
import { useAuth } from '../../hooks/useAuth';

const NAV = [
  { to: '/dashboard', label: 'Home', icon: Home, end: true },
  { to: '/worlds', label: 'Adventure', icon: Map },
  { to: '/daily-challenge', label: 'Daily Challenge', icon: Calendar },
  { to: '/friends', label: 'Friends', icon: Users },
  { to: '/achievements', label: 'Achievements', icon: Trophy },
  { to: '/leaderboards', label: 'Leaderboard', icon: BarChart3 },
  { to: '/rewards', label: 'Rewards', icon: Gift },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(() => localStorage.getItem('sq-sidebar') === 'collapsed');
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('sq-sidebar', next ? 'collapsed' : 'expanded');
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <motion.aside
      animate={{ width: collapsed ? 72 : 240 }}
      transition={{ duration: 0.25, ease: [0.25, 0.1, 0.25, 1] }}
      className="hidden md:flex flex-col h-screen sticky top-0 border-r border-border bg-surface/80 backdrop-blur-xl shrink-0"
    >
      <div className={`flex items-center p-4 ${collapsed ? 'justify-center' : 'justify-between'}`}>
        {!collapsed ? <Logo to="/dashboard" showTagline /> : <Logo to="/dashboard" compact />}
        <button
          type="button"
          onClick={toggle}
          className={`p-2 rounded-lg text-muted hover:text-text hover:bg-white/5 transition-colors duration-150 ${collapsed ? 'absolute -right-3 top-6 bg-surface border border-border z-10' : ''}`}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 px-3 py-2 space-y-1 overflow-y-auto">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            title={collapsed ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-primary/10 text-primary'
                  : 'text-muted hover:text-text hover:bg-white/5'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Icon size={20} strokeWidth={1.75} className="shrink-0" />
            <AnimatePresence>
              {!collapsed && (
                <motion.span
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  className="whitespace-nowrap overflow-hidden"
                >
                  {label}
                </motion.span>
              )}
            </AnimatePresence>
          </NavLink>
        ))}

        {user?.role === 'ADMIN' && (
          <NavLink
            to="/admin"
            title={collapsed ? 'Admin' : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150 ${
                isActive ? 'bg-secondary/10 text-secondary' : 'text-muted hover:text-text hover:bg-white/5'
              } ${collapsed ? 'justify-center' : ''}`
            }
          >
            <Shield size={20} strokeWidth={1.75} />
            {!collapsed && <span>Admin</span>}
          </NavLink>
        )}
      </nav>

      <div className="p-3 border-t border-border">
        {!collapsed && user && (
          <div className="px-3 py-2 mb-2">
            <p className="text-sm font-semibold truncate">{user.username}</p>
            <p className="text-xs text-muted">Level {user.playerLevel ?? user.level ?? 1}</p>
          </div>
        )}
        <button
          type="button"
          onClick={handleLogout}
          className={`flex items-center gap-3 w-full px-3 py-2.5 rounded-xl text-sm font-medium text-muted hover:text-error hover:bg-error/5 transition-colors duration-150 ${collapsed ? 'justify-center' : ''}`}
        >
          <LogOut size={20} strokeWidth={1.75} />
          {!collapsed && <span>Sign Out</span>}
        </button>
      </div>
    </motion.aside>
  );
}
