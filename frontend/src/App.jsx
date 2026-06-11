import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './hooks/useAuth';
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import PublicLayout from './layouts/PublicLayout';
import AuthLayout from './layouts/AuthLayout';
import MainLayout from './layouts/MainLayout';
import AdminLayout from './layouts/AdminLayout';
import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import ForgotPasswordPage from './pages/ForgotPasswordPage';
import ResetPasswordPage from './pages/ResetPasswordPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import GameLayout from './layouts/GameLayout';
import PlayLevelPage from './pages/PlayLevelPage';
import WorldsPage from './pages/WorldsPage';
import WorldDetailPage from './pages/WorldDetailPage';
import EconomyHistoryPage from './pages/EconomyHistoryPage';
import PlayDailyChallengePage from './pages/PlayDailyChallengePage';
import DailyChallengeHistoryPage from './pages/DailyChallengeHistoryPage';
import AchievementsPage from './pages/AchievementsPage';
import FriendsPage from './pages/FriendsPage';
import FriendSearchPage from './pages/FriendSearchPage';
import FriendRequestsPage from './pages/FriendRequestsPage';
import FriendProfilePage from './pages/FriendProfilePage';
import ChallengeHistoryPage from './pages/ChallengeHistoryPage';
import PlayFriendChallengePage from './pages/PlayFriendChallengePage';
import LeaderboardsPage from './pages/LeaderboardsPage';
import FriendsLeaderboardPage from './pages/FriendsLeaderboardPage';
import LeaderboardPlayerPage from './pages/LeaderboardPlayerPage';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import AdminUsersPage from './pages/admin/AdminUsersPage';
import AdminUserDetailPage from './pages/admin/AdminUserDetailPage';
import AdminChallengesPage from './pages/admin/AdminChallengesPage';
import AdminLevelsPage from './pages/admin/AdminLevelsPage';
import AdminRewardsPage from './pages/admin/AdminRewardsPage';
import AdminReportsPage from './pages/admin/AdminReportsPage';
import AdminAnalyticsPage from './pages/admin/AdminAnalyticsPage';
import AdminAiPage from './pages/admin/AdminAiPage';
import AdminRetentionPage from './pages/admin/AdminRetentionPage';
import AdminSystemHealthPage from './pages/admin/AdminSystemHealthPage';
import RewardsStorePage from './pages/RewardsStorePage';

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route path="/" element={<LandingPage />} />
          </Route>

          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password" element={<ResetPasswordPage />} />
          </Route>

          <Route
            path="/onboarding"
            element={
              <ProtectedRoute requireOnboarding={false}>
                <OnboardingPage />
              </ProtectedRoute>
            }
          />

          <Route
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/profile/economy" element={<EconomyHistoryPage />} />
            <Route path="/daily-challenge/history" element={<DailyChallengeHistoryPage />} />
            <Route path="/achievements" element={<AchievementsPage />} />
            <Route path="/friends" element={<FriendsPage />} />
            <Route path="/friends/search" element={<FriendSearchPage />} />
            <Route path="/friends/requests" element={<FriendRequestsPage />} />
            <Route path="/friends/challenges/history" element={<ChallengeHistoryPage />} />
            <Route path="/friends/:userId" element={<FriendProfilePage />} />
            <Route path="/leaderboards" element={<LeaderboardsPage />} />
            <Route path="/leaderboards/friends" element={<FriendsLeaderboardPage />} />
            <Route path="/leaderboards/player/:userId" element={<LeaderboardPlayerPage />} />
            <Route path="/settings" element={<SettingsPage />} />
            <Route path="/rewards" element={<RewardsStorePage />} />
            <Route path="/worlds" element={<WorldsPage />} />
            <Route path="/world/:worldId" element={<WorldDetailPage />} />
            <Route path="/admin/ai-challenges" element={<Navigate to="/admin/ai" replace />} />
            <Route path="/admin/recognition" element={<Navigate to="/admin/ai" replace />} />
            <Route path="/admin/adaptive" element={<Navigate to="/admin/analytics" replace />} />
          </Route>

          <Route
            element={
              <AdminRoute>
                <AdminLayout />
              </AdminRoute>
            }
          >
            <Route path="/admin" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/users/:userId" element={<AdminUserDetailPage />} />
            <Route path="/admin/challenges" element={<AdminChallengesPage />} />
            <Route path="/admin/levels" element={<AdminLevelsPage />} />
            <Route path="/admin/rewards" element={<AdminRewardsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
            <Route path="/admin/analytics" element={<AdminAnalyticsPage />} />
            <Route path="/admin/ai" element={<AdminAiPage />} />
            <Route path="/admin/retention" element={<AdminRetentionPage />} />
            <Route path="/admin/system-health" element={<AdminSystemHealthPage />} />
          </Route>

          <Route
            element={
              <ProtectedRoute>
                <GameLayout />
              </ProtectedRoute>
            }
          >
            <Route path="/play" element={<Navigate to="/worlds" replace />} />
            <Route path="/play/:levelId" element={<PlayLevelPage />} />
            <Route path="/daily-challenge" element={<PlayDailyChallengePage />} />
            <Route path="/friends/challenge/:challengeId" element={<PlayFriendChallengePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
