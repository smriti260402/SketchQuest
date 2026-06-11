import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import StatBadge from '../components/StatBadge';
import LoadingSpinner from '../components/LoadingSpinner';
import * as lbApi from '../services/leaderboardService';

export default function LeaderboardPlayerPage() {
  const { userId } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    lbApi.fetchPlayerProfile(userId).then(setProfile).finally(() => setLoading(false));
  }, [userId]);

  if (loading) return <LoadingSpinner message="Loading player..." />;
  if (!profile) return <p className="text-center text-text/50">Player not found</p>;

  const stats = [
    { label: 'Level', value: profile.playerLevel, icon: '⭐' },
    { label: 'XP', value: profile.xp?.toLocaleString(), icon: '⚡' },
    { label: 'Coins', value: profile.coins?.toLocaleString(), icon: '🪙' },
    { label: 'Accuracy', value: `${profile.accuracy}%`, icon: '🎯' },
    { label: 'Current Streak', value: `${profile.currentStreak} 🔥`, icon: '🔥' },
    { label: 'Achievements', value: profile.achievementsEarned, icon: '🏆' },
    { label: 'Global Rank', value: profile.currentRank ? `#${profile.currentRank}` : '—', icon: '📊' },
    { label: 'Best Rank', value: profile.highestRank ? `#${profile.highestRank}` : '—', icon: '🏅' },
  ];

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <Link to="/leaderboards" className="text-text/50 hover:text-text text-sm font-semibold">
        ← Leaderboards
      </Link>

      <GameCard glow>
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col sm:flex-row items-center gap-6"
        >
          <img
            src={profile.avatar}
            alt=""
            className="h-24 w-24 rounded-3xl border-4 border-reward/40 shadow-xl"
          />
          <div className="flex-1 text-center sm:text-left">
            <h1 className="font-display text-3xl font-bold">{profile.username}</h1>
            <p className="text-text/50">Highest Level: {profile.highestLevel}</p>
            {profile.badges?.length ? (
              <div className="flex flex-wrap gap-2 mt-3 justify-center sm:justify-start">
                {profile.badges.map((b) => (
                  <span
                    key={b.id}
                    className="rounded-full bg-reward/20 border border-reward/30 px-3 py-1 text-xs font-semibold"
                  >
                    {b.icon} {b.label}
                  </span>
                ))}
              </div>
            ) : null}
          </div>
        </motion.div>
      </GameCard>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {stats.map((s) => (
          <StatBadge key={s.label} label={s.label} value={s.value} icon={s.icon} />
        ))}
      </div>
    </div>
  );
}
