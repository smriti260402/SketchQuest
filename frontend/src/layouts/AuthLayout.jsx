import { Navigate, Outlet } from 'react-router-dom';
import UniverseBackground from '../components/design/UniverseBackground';
import AuthVisual from '../components/design/AuthVisual';
import Logo from '../components/design/Logo';
import { useAuth } from '../hooks/useAuth';
import LoadingSpinner from '../components/LoadingSpinner';

export default function AuthLayout() {
  const { isAuthenticated, loading, user } = useAuth();

  if (loading) return <LoadingSpinner />;
  if (isAuthenticated) {
    return <Navigate to={user?.onboardingCompleted ? '/dashboard' : '/onboarding'} replace />;
  }

  return (
    <div className="min-h-screen grid lg:grid-cols-2 relative">
      <UniverseBackground />
      <AuthVisual />
      <div className="flex flex-col justify-center px-6 py-12 sm:px-12 lg:px-16 relative z-10">
        <div className="lg:hidden mb-8">
          <Logo to="/" showTagline />
        </div>
        <Outlet />
      </div>
    </div>
  );
}
