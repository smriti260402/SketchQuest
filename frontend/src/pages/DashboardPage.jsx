import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Zap, Coins, Gem, Play, ChevronRight, Flame } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import GameCard from '../components/GameCard';
import ProgressBar from '../components/ProgressBar';
import Button from '../components/Button';
import DailyChallengeCard from '../components/daily/DailyChallengeCard';
import StreakWidget from '../components/daily/StreakWidget';
import DailyRewardModal from '../components/daily/DailyRewardModal';
import AchievementWidget from '../components/achievements/AchievementWidget';
import SocialWidget from '../components/social/SocialWidget';
import LeaderboardWidget from '../components/leaderboard/LeaderboardWidget';
import * as achievementService from '../services/achievementService';
import * as worldService from '../services/worldService';
import * as dailyService from '../services/dailyChallengeService';
import * as streakApi from '../services/streakService';

export default function DashboardPage() {
  const { user, progress: wallet, updateWallet } = useAuth();
  const navigate = useNavigate();
  const [worldProgress, setWorldProgress] = useState(null);
  const [dailyToday, setDailyToday] = useState(null);
  const [streakData, setStreakData] = useState(null);
  const [calendar, setCalendar] = useState(null);
  const [claimModal, setClaimModal] = useState(false);
  const [claiming, setClaiming] = useState(false);
  const [achievementData, setAchievementData] = useState(null);

  const refresh = useCallback(() => {
    worldService.fetchProgress().then(setWorldProgress).catch(() => {});
    dailyService.fetchToday().then(setDailyToday).catch(() => {});
    streakApi.fetchStreak().then((d) => {
      setStreakData(d.streak);
      setCalendar(d.calendar);
    }).catch(() => {});
    achievementService.fetchProgress().then(setAchievementData).catch(() => {});
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  if (!user) return null;

  const xpInfo = wallet || user;
  const xpPercent = xpInfo.xpToNext
    ? Math.round((xpInfo.xpInLevel / xpInfo.xpToNext) * 100)
    : Math.min(100, (user.xp % 500) / 5);

  const handleContinue = () => {
    if (worldProgress?.continueLevelId) navigate(`/play/${worldProgress.continueLevelId}`);
    else navigate('/worlds');
  };

  const handleClaimDaily = async () => {
    setClaiming(true);
    try {
      const result = await dailyService.claimReward();
      updateWallet(result.wallet);
      setClaimModal(false);
      refresh();
    } finally {
      setClaiming(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Hero — Mission Control */}
      <section className="panel-elevated p-6 md:p-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-72 h-72 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="relative flex flex-col lg:flex-row lg:items-center gap-8">
          <div className="flex items-center gap-5">
            <img
              src={user.avatar}
              alt={user.username}
              className="h-16 w-16 rounded-2xl border-2 border-primary/30 object-cover"
            />
            <div>
              <p className="text-muted text-sm font-medium">Mission Control</p>
              <h1 className="font-display text-2xl md:text-3xl font-bold">{user.username}</h1>
              <p className="text-muted text-sm mt-0.5">Level {user.playerLevel ?? user.level ?? 1}</p>
            </div>
          </div>

          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="panel px-4 py-3">
              <div className="flex items-center gap-1.5 text-muted text-xs mb-1"><Zap size={12} /> XP</div>
              <p className="font-display font-bold text-primary">{user.xp?.toLocaleString()}</p>
            </div>
            <div className="panel px-4 py-3">
              <div className="flex items-center gap-1.5 text-muted text-xs mb-1"><Coins size={12} /> Coins</div>
              <p className="font-display font-bold text-warning">{user.coins?.toLocaleString()}</p>
            </div>
            <div className="panel px-4 py-3">
              <div className="flex items-center gap-1.5 text-muted text-xs mb-1"><Gem size={12} /> Diamonds</div>
              <p className="font-display font-bold text-accent">{user.diamonds}</p>
            </div>
            <div className="panel px-4 py-3">
              <div className="flex items-center gap-1.5 text-muted text-xs mb-1"><Flame size={12} /> Streak</div>
              <p className="font-display font-bold text-secondary">{streakData?.currentStreak ?? 0}</p>
            </div>
          </div>
        </div>

        <div className="relative mt-6">
          <div className="flex justify-between text-xs text-muted mb-2">
            <span>Level Progress</span>
            <span>{xpPercent}%</span>
          </div>
          <ProgressBar percent={xpPercent} />
        </div>
      </section>

      {/* Featured Challenge */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-lg font-bold">Featured Challenge</h2>
          {dailyToday?.canClaim && (
            <Button variant="accent" size="sm" onClick={() => setClaimModal(true)}>
              Claim Reward
            </Button>
          )}
        </div>
        <DailyChallengeCard today={dailyToday} onRefresh={refresh} />
      </section>

      {/* Continue Journey */}
      <section>
        <h2 className="font-display text-lg font-bold mb-4">Continue Journey</h2>
        <GameCard elevated className="relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <p className="text-muted text-sm mb-1">
                {worldProgress?.isNewPlayer ? 'Start your adventure' : worldProgress?.currentWorld ?? 'Adventure'}
              </p>
              <h3 className="font-display text-xl font-bold">
                {worldProgress?.isNewPlayer
                  ? 'Level 1 — Nature Explorer'
                  : `Level ${worldProgress?.currentLevel ?? 1}`}
              </h3>
              {!worldProgress?.isNewPlayer && (
                <div className="mt-4 max-w-xs">
                  <ProgressBar percent={worldProgress?.progressPercent ?? 0} />
                  <p className="text-xs text-muted mt-1">{worldProgress?.progressPercent ?? 0}% world complete</p>
                </div>
              )}
            </div>
            <div className="flex gap-3">
              <Button variant="primary" size="lg" onClick={handleContinue}>
                <Play size={18} /> Continue
              </Button>
              <Link to="/worlds">
                <Button variant="outline" size="lg">World Map</Button>
              </Link>
            </div>
          </div>
        </GameCard>
      </section>

      {/* Quick sections grid */}
      <div className="grid lg:grid-cols-2 gap-6">
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold">Streak</h2>
            <Link to="/daily-challenge/history" className="text-sm text-primary flex items-center gap-1 hover:underline">
              History <ChevronRight size={14} />
            </Link>
          </div>
          <StreakWidget streakData={streakData} calendar={calendar} onRefresh={refresh} onMilestone={(r) => updateWallet(r.wallet)} />
        </section>

        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-lg font-bold">Achievements</h2>
            <Link to="/achievements" className="text-sm text-primary flex items-center gap-1 hover:underline">
              View all <ChevronRight size={14} />
            </Link>
          </div>
          <AchievementWidget widget={achievementData?.widget} stats={achievementData?.stats} />
        </section>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <section>
          <h2 className="font-display text-lg font-bold mb-4">Friend Activity</h2>
          <SocialWidget />
        </section>
        <section>
          <h2 className="font-display text-lg font-bold mb-4">Leaderboard</h2>
          <LeaderboardWidget />
        </section>
      </div>

      <DailyRewardModal
        rewards={claimModal ? dailyToday?.challenge?.rewards : null}
        onClaim={handleClaimDaily}
        loading={claiming}
      />
    </div>
  );
}
