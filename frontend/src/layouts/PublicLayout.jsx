import { Outlet, Link } from 'react-router-dom';
import UniverseBackground from '../components/design/UniverseBackground';
import Logo from '../components/design/Logo';
import Button from '../components/Button';

export default function PublicLayout() {
  return (
    <div className="min-h-screen flex flex-col relative">
      <UniverseBackground />
      <header className="relative z-10 flex items-center justify-between px-6 py-5 border-b border-border/50">
        <Logo to="/" showTagline />
        <div className="flex items-center gap-3">
          <Link to="/login">
            <Button variant="ghost" size="sm">Sign In</Button>
          </Link>
          <Link to="/register">
            <Button variant="primary" size="sm">Get Started</Button>
          </Link>
        </div>
      </header>
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
    </div>
  );
}
