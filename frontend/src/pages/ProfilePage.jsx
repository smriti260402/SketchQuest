import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import GameCard from '../components/GameCard';
import StatBadge from '../components/StatBadge';
import AvatarCard from '../components/onboarding/AvatarCard';
import Button from '../components/Button';
import EconomyCard from '../components/economy/EconomyCard';
import { AVATARS } from '../constants/avatars';
import * as userService from '../services/userService';
import * as friendApi from '../services/friendService';
import * as lbApi from '../services/leaderboardService';

export default function ProfilePage() {
  const { user, stats, progress, updateUser } = useAuth();
  const [editingAvatar, setEditingAvatar] = useState(false);
  const [selectedAvatar, setSelectedAvatar] = useState(user?.avatarId || 'explorer');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [socialStats, setSocialStats] = useState(null);
  const [rankData, setRankData] = useState(null);

  useEffect(() => {
    friendApi.fetchSocialStats().then((d) => setSocialStats(d.stats)).catch(() => {});
    lbApi.fetchMyRanks().then(setRankData).catch(() => {});
  }, []);

  if (!user) return null;

  const socialCards = socialStats
    ? [
        { label: 'Friends', value: socialStats.friendsCount, icon: '👥' },
        { label: 'Challenges Won', value: socialStats.challengesWon, icon: '🏆' },
        { label: 'Challenges Lost', value: socialStats.challengesLost, icon: '💔' },
        { label: 'Win Percentage', value: `${socialStats.winRate}%`, icon: '📊' },
      ]
    : [];

  const economyStats = [
    { label: 'Player Level', value: user.playerLevel ?? user.level ?? 1, icon: '⭐' },
    { label: 'Total XP', value: (user.xp ?? 0).toLocaleString(), icon: '⚡' },
    { label: 'Coins', value: (user.coins ?? 0).toLocaleString(), icon: '🪙' },
    { label: 'Diamonds', value: user.diamonds ?? 0, icon: '💎' },
    { label: 'Worlds Completed', value: stats?.worldsCompleted ?? 0, icon: '🗺️' },
    { label: 'Levels Completed', value: stats?.totalLevelsCompleted ?? 0, icon: '✅' },
  ];

  const achievementStats = [
    { label: 'Achievements Earned', value: stats?.achievementsUnlocked ?? stats?.achievementsEarned ?? 0, icon: '🏆' },
    { label: 'Completion Rate', value: `${stats?.achievementCompletionRate ?? 0}%`, icon: '📊' },
    { label: 'Rare Achievements', value: stats?.rareAchievements ?? 0, icon: '✨' },
    {
      label: 'Total Rewards Earned',
      value: stats?.totalAchievementRewards
        ? `${stats.totalAchievementRewards.coins}🪙 ${stats.totalAchievementRewards.diamonds}💎`
        : '0',
      icon: '🎁',
    },
  ];

  const streakStats = [
    { label: 'Current Streak', value: `${stats?.currentStreak ?? 0} 🔥`, icon: '🔥' },
    { label: 'Longest Streak', value: stats?.longestStreak ?? 0, icon: '🏆' },
    { label: 'Daily Challenges Done', value: stats?.totalDailyChallengesCompleted ?? 0, icon: '📅' },
    { label: 'Daily Rewards Earned', value: stats?.totalDailyRewardsEarned ?? 0, icon: '🎁' },
  ];

  const hintStats = [
    { label: 'Hints Purchased', value: stats?.totalHintsPurchased ?? 0, icon: '💡' },
    { label: 'Coins Spent on Hints', value: stats?.totalCoinsSpent ?? 0, icon: '🪙' },
    { label: 'Diamonds Spent', value: stats?.totalDiamondsSpent ?? 0, icon: '💎' },
    { label: 'Letters Revealed', value: stats?.totalLettersRevealed ?? 0, icon: '🔤' },
    { label: 'Most Used Hint', value: stats?.mostUsedHint?.replace('COIN_HINT_', 'Hint ').replace('LETTER_REVEAL', 'Letter') ?? '—', icon: '📊' },
    { label: 'Avg Hints / Level', value: stats?.averageHintsPerLevel ?? 0, icon: '📈' },
  ];

  const statCards = [
    { label: 'Total Levels Completed', value: stats?.totalLevelsCompleted ?? 0, icon: '✅' },
    { label: 'Current World', value: stats?.currentWorld ?? '—', icon: '🌍' },
    { label: 'Current Level', value: stats?.currentLevel ? `#${stats.currentLevel}` : '—', icon: '📍' },
    { label: 'Highest Level Reached', value: stats?.highestLevelReached ? `#${stats.highestLevelReached}` : '—', icon: '🏔️' },
    { label: 'Worlds Completed', value: stats?.worldsCompleted ?? 0, icon: '🗺️' },
    { label: 'Avg Accuracy', value: `${stats?.averageAccuracy ?? 0}%`, icon: '🎯' },
  ];

  const saveAvatar = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const { user: updated } = await userService.updateProfile({ avatarId: selectedAvatar });
      updateUser(updated);
      setEditingAvatar(false);
      setMessage('Avatar updated!');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to update avatar');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8 animate-slide-up max-w-4xl mx-auto">
      <GameCard glow>
        <div className="flex flex-col sm:flex-row items-center gap-6">
          <img src={user.avatar} alt="" className="h-28 w-28 rounded-3xl border-4 border-secondary/50 shadow-xl" />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-3xl font-bold text-gradient">{user.username}</h1>
            <p className="text-text/50">{user.email}</p>
          </div>
          <Button variant="outline" size="sm" onClick={() => setEditingAvatar(!editingAvatar)}>
            {editingAvatar ? 'Cancel' : 'Change Avatar'}
          </Button>
        </div>

        {editingAvatar ? (
          <div className="mt-8 pt-8 border-t border-white/5">
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
              {AVATARS.map((avatar) => (
                <AvatarCard
                  key={avatar.id}
                  avatar={avatar}
                  selected={selectedAvatar === avatar.id}
                  onSelect={setSelectedAvatar}
                />
              ))}
            </div>
            <Button variant="primary" loading={saving} onClick={saveAvatar}>
              Save Avatar
            </Button>
          </div>
        ) : null}

        {message ? <p className="mt-4 text-sm text-success">{message}</p> : null}
      </GameCard>

      <EconomyCard wallet={progress} user={user} hintStats={stats} />

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold">Economy & Progression</h2>
          <Link to="/profile/economy" className="text-sm text-primary font-semibold hover:underline">
            Full History →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {economyStats.map((s) => (
            <GameCard key={s.label} className="text-center">
              <span className="text-3xl block mb-2">{s.icon}</span>
              <p className="text-2xl font-bold text-gradient font-display">{s.value}</p>
              <p className="text-text/50 text-sm mt-1">{s.label}</p>
            </GameCard>
          ))}
        </div>
      </div>

      {rankData?.badges?.length ? (
        <GameCard glow className="border-reward/20">
          <h2 className="font-display text-lg font-bold mb-3">Rank Badges</h2>
          <div className="flex flex-wrap gap-2">
            {rankData.badges.map((b) => (
              <span
                key={b.id}
                className="rounded-full bg-reward/20 border border-reward/30 px-4 py-2 text-sm font-semibold"
              >
                {b.icon} {b.label}
              </span>
            ))}
          </div>
          <Link to="/leaderboards" className="text-sm text-primary font-semibold hover:underline mt-3 inline-block">
            View Leaderboards →
          </Link>
        </GameCard>
      ) : null}

      {socialCards.length > 0 ? (
        <div>
          <div className="flex items-center justify-between mb-6">
            <h2 className="font-display text-2xl font-bold">Social</h2>
            <Link to="/friends" className="text-sm text-primary font-semibold hover:underline">
              Friends Hub →
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
            {socialCards.map((s) => (
              <GameCard key={s.label} className="text-center">
                <span className="text-3xl block mb-2">{s.icon}</span>
                <p className="text-2xl font-bold text-gradient font-display">{s.value}</p>
                <p className="text-text/50 text-sm mt-1">{s.label}</p>
              </GameCard>
            ))}
          </div>
        </div>
      ) : null}

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-bold">Achievements</h2>
          <Link to="/achievements" className="text-sm text-primary font-semibold hover:underline">
            Achievement Center →
          </Link>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {achievementStats.map((s) => (
            <GameCard key={s.label} className="text-center">
              <span className="text-3xl block mb-2">{s.icon}</span>
              <p className="text-2xl font-bold text-gradient font-display">{s.value}</p>
              <p className="text-text/50 text-sm mt-1">{s.label}</p>
            </GameCard>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-bold mb-6">Daily & Streak</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          {streakStats.map((s) => (
            <GameCard key={s.label} className="text-center">
              <span className="text-3xl block mb-2">{s.icon}</span>
              <p className="text-2xl font-bold text-gradient font-display">{s.value}</p>
              <p className="text-text/50 text-sm mt-1">{s.label}</p>
            </GameCard>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-bold mb-6">Hint Statistics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 mb-8">
          {hintStats.map((s) => (
            <GameCard key={s.label} className="text-center">
              <span className="text-3xl block mb-2">{s.icon}</span>
              <p className="text-2xl font-bold text-gradient font-display">{s.value}</p>
              <p className="text-text/50 text-sm mt-1">{s.label}</p>
            </GameCard>
          ))}
        </div>
      </div>

      <div>
        <h2 className="font-display text-2xl font-bold mb-6">Adventure Statistics</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {statCards.map((s) => (
            <GameCard key={s.label} className="text-center">
              <span className="text-3xl block mb-2">{s.icon}</span>
              <p className="text-2xl font-bold text-gradient font-display">{s.value}</p>
              <p className="text-text/50 text-sm mt-1">{s.label}</p>
            </GameCard>
          ))}
        </div>
      </div>
    </div>
  );
}
