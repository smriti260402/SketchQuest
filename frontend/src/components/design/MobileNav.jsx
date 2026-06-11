import { NavLink } from 'react-router-dom';
import { Home, Map, Calendar, Users, User } from 'lucide-react';

const ITEMS = [
  { to: '/dashboard', icon: Home, end: true },
  { to: '/worlds', icon: Map },
  { to: '/daily-challenge', icon: Calendar },
  { to: '/friends', icon: Users },
  { to: '/profile', icon: User },
];

export default function MobileNav() {
  return (
    <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 border-t border-border bg-surface/95 backdrop-blur-xl safe-area-pb">
      <div className="flex justify-around items-center h-16 px-2">
        {ITEMS.map(({ to, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              `flex flex-col items-center justify-center gap-0.5 p-2 rounded-xl transition-colors duration-150 ${
                isActive ? 'text-primary' : 'text-muted'
              }`
            }
          >
            <Icon size={22} strokeWidth={1.75} />
          </NavLink>
        ))}
      </div>
    </nav>
  );
}
