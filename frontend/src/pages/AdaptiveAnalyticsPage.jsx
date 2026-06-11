import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as gameService from '../services/gameService';

export default function AdaptiveAnalyticsPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gameService.fetchAdaptiveAdmin().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading adaptive analytics..." />;

  return (
    <div className="space-y-6 animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center gap-4 flex-wrap">
        <Link to="/dashboard" className="text-text/50 hover:text-text text-sm font-semibold">
          ← Dashboard
        </Link>
        <h1 className="font-display text-3xl font-bold text-gradient">Adaptive Difficulty Analytics</h1>
        <Link to="/admin/recognition" className="text-sm text-primary hover:underline ml-auto">
          Recognition →
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Avg Accuracy</p>
          <p className="text-3xl font-bold text-primary">{data?.averageAccuracy ?? 0}%</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Avg Win Rate</p>
          <p className="text-3xl font-bold text-success">{data?.averageWinRate ?? 0}%</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Avg Hints Used</p>
          <p className="text-3xl font-bold text-reward">{data?.averageHintsUsed ?? 0}</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Players Tracked</p>
          <p className="text-3xl font-bold">{data?.totalPlayersTracked ?? 0}</p>
        </GameCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GameCard>
          <h2 className="font-bold mb-4">Difficulty Distribution</h2>
          <div className="space-y-2">
            {(data?.difficultyDistribution ?? []).map((d) => (
              <div key={d.difficulty} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2">
                <span className="capitalize">{d.difficulty}</span>
                <span className="font-bold">{d.count}</span>
              </div>
            ))}
            {!(data?.difficultyDistribution?.length) && (
              <p className="text-text/50 text-sm">No skill profiles yet.</p>
            )}
          </div>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">Hint Usage Distribution</h2>
          <div className="space-y-2">
            {(data?.hintUsageDistribution ?? []).map((h) => (
              <div key={h.hintType} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2">
                <span>{h.hintType.replace(/_/g, ' ')}</span>
                <span className="font-bold">{h.count}</span>
              </div>
            ))}
          </div>
        </GameCard>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <GameCard>
          <h2 className="font-bold mb-4">Most Failed Words</h2>
          <div className="space-y-2">
            {(data?.mostFailedWords ?? []).map((w, i) => (
              <motion.div
                key={w.word}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2 capitalize"
              >
                <span>{w.word}</span>
                <span className="font-bold text-warning">{w.count}</span>
              </motion.div>
            ))}
          </div>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">Most Successful Words</h2>
          <div className="space-y-2">
            {(data?.mostSuccessfulWords ?? []).map((w, i) => (
              <motion.div
                key={w.word}
                initial={{ opacity: 0, x: -6 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2 capitalize"
              >
                <span>{w.word}</span>
                <span className="font-bold text-success">{w.count}</span>
              </motion.div>
            ))}
          </div>
        </GameCard>
      </div>
    </div>
  );
}
