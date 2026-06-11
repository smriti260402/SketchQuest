import { Outlet } from 'react-router-dom';
import UniverseBackground from '../components/design/UniverseBackground';
import Sidebar from '../components/design/Sidebar';
import MobileNav from '../components/design/MobileNav';
import PageTransition from '../components/design/PageTransition';
import NotificationCenter from '../components/social/NotificationCenter';

export default function MainLayout() {
  return (
    <div className="min-h-screen flex relative">
      <UniverseBackground intensity="subtle" />
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen min-w-0">
        <header className="md:hidden flex items-center justify-between px-4 py-3 border-b border-border bg-surface/80 backdrop-blur-xl sticky top-0 z-30">
          <span className="font-display font-bold text-text">SketchQuest AI</span>
          <NotificationCenter />
        </header>
        <div className="hidden md:flex justify-end px-8 pt-6">
          <NotificationCenter />
        </div>
        <main className="flex-1 px-4 md:px-8 py-6 md:py-8 pb-24 md:pb-8 max-w-7xl w-full mx-auto">
          <PageTransition>
            <Outlet />
          </PageTransition>
        </main>
        <MobileNav />
      </div>
    </div>
  );
}
