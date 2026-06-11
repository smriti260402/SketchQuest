import { NavLink, Outlet, Link } from 'react-router-dom';
import UniverseBackground from '../components/design/UniverseBackground';
import Logo from '../components/design/Logo';

const NAV = [
  { to: '/admin', label: 'Dashboard', end: true },
  { to: '/admin/users', label: 'Users' },
  { to: '/admin/challenges', label: 'Challenges' },
  { to: '/admin/levels', label: 'Levels' },
  { to: '/admin/rewards', label: 'Rewards' },
  { to: '/admin/reports', label: 'Reports' },
  { to: '/admin/analytics', label: 'Analytics' },
  { to: '/admin/ai', label: 'AI Analytics' },
  { to: '/admin/retention', label: 'Retention' },
  { to: '/admin/system-health', label: 'System Health' },
];

export default function AdminLayout() {
  return (
    <div className="min-h-screen flex relative">
      <UniverseBackground intensity="subtle" />
      <aside className="w-56 shrink-0 border-r border-border bg-surface/80 backdrop-blur-xl p-4 hidden md:flex flex-col gap-1 relative z-10">
        <Logo to="/admin" className="mb-6 px-2" />
        {NAV.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              `rounded-xl px-3 py-2 text-sm font-medium transition-colors duration-150 ${
                isActive ? 'bg-primary/10 text-primary' : 'text-muted hover:text-text hover:bg-white/5'
              }`
            }
          >
            {item.label}
          </NavLink>
        ))}
        <Link to="/dashboard" className="mt-auto text-sm text-muted hover:text-text px-2 pt-4">
          ← Mission Control
        </Link>
      </aside>
      <main className="flex-1 p-4 md:p-8 overflow-auto relative z-10">
        <Outlet />
      </main>
    </div>
  );
}
