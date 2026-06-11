import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as gameService from '../services/gameService';

export default function AiChallengeMonitorPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    gameService.fetchAiAdmin().then(setData).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading AI analytics..." />;

  return (
    <div className="space-y-6 animate-slide-up max-w-4xl mx-auto">
      <div className="flex items-center gap-4 flex-wrap">
        <Link to="/dashboard" className="text-text/50 hover:text-text text-sm font-semibold">
          ← Dashboard
        </Link>
        <h1 className="font-display text-3xl font-bold text-gradient">AI Challenge Monitor</h1>
        <Link
          to="/admin/recognition"
          className="text-sm text-primary hover:underline ml-auto"
        >
          Recognition Analytics →
        </Link>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Total Generated</p>
          <p className="text-3xl font-bold text-primary">{data?.totalChallenges ?? 0}</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Completion Rate</p>
          <p className="text-3xl font-bold text-success">{data?.completionRate ?? 0}%</p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">AI Requests</p>
          <p className="text-3xl font-bold text-reward">
            {data?.aiServiceStats?.ai_requests ?? '—'}
          </p>
        </GameCard>
        <GameCard className="text-center">
          <p className="text-text/50 text-sm">Est. Cost (USD)</p>
          <p className="text-3xl font-bold">
            ${data?.aiServiceStats?.estimated_cost_usd ?? '0'}
          </p>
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
          </div>
        </GameCard>

        <GameCard>
          <h2 className="font-bold mb-4">Source Distribution</h2>
          <div className="space-y-2">
            {(data?.sourceDistribution ?? []).map((s) => (
              <div key={s.source} className="flex justify-between text-sm rounded-xl bg-background/40 px-4 py-2">
                <span className="capitalize">{s.source}</span>
                <span className="font-bold">{s.count}</span>
              </div>
            ))}
          </div>
        </GameCard>
      </div>

      <GameCard>
        <h2 className="font-bold mb-4">Recent Challenges</h2>
        <div className="space-y-2 max-h-80 overflow-y-auto">
          {(data?.recentChallenges ?? []).map((c, i) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: i * 0.03 }}
              className="rounded-xl bg-background/40 px-4 py-3 text-sm"
            >
              <div className="flex justify-between">
                <span className="font-semibold">{c.user?.username}</span>
                <span className="text-xs text-text/40 capitalize">{c.source}</span>
              </div>
              <p className="text-reward font-mono font-bold">{c.word}</p>
              <p className="text-text/50 truncate">{c.clue}</p>
            </motion.div>
          ))}
        </div>
      </GameCard>

      <GameCard>
        <h2 className="font-bold mb-4">Error Logs</h2>
        <div className="space-y-2 max-h-48 overflow-y-auto text-sm">
          {(data?.recentLogs ?? [])
            .filter((l) => l.error)
            .map((l) => (
              <div key={l.id} className="rounded-xl bg-danger/10 border border-danger/20 px-4 py-2">
                <p className="text-danger">{l.error}</p>
                <p className="text-xs text-text/40">{new Date(l.createdAt).toLocaleString()}</p>
              </div>
            ))}
          {!data?.recentLogs?.some((l) => l.error) ? (
            <p className="text-text/50">No recent errors</p>
          ) : null}
        </div>
      </GameCard>
    </div>
  );
}
