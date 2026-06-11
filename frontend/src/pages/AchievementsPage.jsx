import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import AchievementCard from '../components/achievements/AchievementCard';
import { useAuth } from '../hooks/useAuth';
import * as achievementService from '../services/achievementService';

const SECTIONS = [
  { key: 'GAMEPLAY', label: 'Gameplay', icon: '🎮' },
  { key: 'ACCURACY', label: 'Accuracy', icon: '🎯' },
  { key: 'DEDUCTION', label: 'Deduction', icon: '🧩' },
  { key: 'STREAK', label: 'Streaks', icon: '🔥' },
];

export default function AchievementsPage() {
  const { updateWallet } = useAuth();
  const [grouped, setGrouped] = useState(null);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(null);

  const refresh = useCallback(() => {
    Promise.all([
      achievementService.fetchUserAchievements(),
      achievementService.fetchProgress(),
    ])
      .then(([achievements, progress]) => {
        setGrouped(achievements);
        setStats(progress.stats);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleClaim = async (achievementId) => {
    setClaiming(achievementId);
    try {
      const result = await achievementService.claimAchievement(achievementId);
      updateWallet(result.wallet);
      refresh();
    } finally {
      setClaiming(null);
    }
  };

  if (loading) return <LoadingSpinner message="Loading achievements..." />;

  return (
    <div className="space-y-8 animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient">Achievement Center</h1>
          <p className="text-text/50">Collect badges and claim rewards for your milestones</p>
        </div>
        <Link to="/dashboard" className="text-sm text-primary font-semibold hover:underline">
          ← Dashboard
        </Link>
      </div>

      {stats ? (
        <GameCard className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <p className="text-2xl font-bold text-primary">{stats.unlocked}/{stats.total}</p>
            <p className="text-xs text-text/50">Unlocked</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-success">{stats.claimed}</p>
            <p className="text-xs text-text/50">Claimed</p>
          </div>
          <div>
            <p className="text-2xl font-bold text-reward">{stats.completionRate}%</p>
            <p className="text-xs text-text/50">Completion</p>
          </div>
          <div>
            <p className="text-2xl font-bold">{stats.rareAchievements}</p>
            <p className="text-xs text-text/50">Rare</p>
          </div>
        </GameCard>
      ) : null}

      {SECTIONS.map((section) => (
        <section key={section.key}>
          <h2 className="font-display text-xl font-bold mb-4 flex items-center gap-2">
            <span>{section.icon}</span> {section.label}
          </h2>
          <div className="space-y-4">
            {(grouped?.[section.key] ?? []).map((a, i) => (
              <motion.div
                key={a.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
              >
                <AchievementCard achievement={a} onClaim={handleClaim} claiming={claiming} />
              </motion.div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}
