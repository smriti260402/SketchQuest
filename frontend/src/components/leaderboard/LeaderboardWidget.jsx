import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProgressBar from '../ProgressBar';
import MovementBadge from './MovementBadge';
import * as lbApi from '../../services/leaderboardService';

export default function LeaderboardWidget() {
  const [data, setData] = useState(null);

  useEffect(() => {
    lbApi.fetchWidget().then(setData).catch(() => {});
  }, []);

  if (!data) return null;

  const progressPercent = data.xpToNext
    ? Math.min(95, Math.round((data.score / (data.score + data.xpToNext)) * 100))
    : 100;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-reward/15 via-card to-secondary/10 p-6 card-glow backdrop-blur-sm">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">🏆 Rankings</h2>
          <Link to="/leaderboards" className="text-sm text-primary font-semibold hover:underline">
            Leaderboards →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5 text-center text-sm">
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Global</p>
            <p className="font-bold text-reward">#{data.globalRank ?? '—'}</p>
            <MovementBadge movement={data.movement} />
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Best</p>
            <p className="font-bold">#{data.bestRank ?? '—'}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Weekly</p>
            <p className="font-bold text-primary">#{data.weeklyRank ?? '—'}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Friends</p>
            <p className="font-bold text-secondary">#{data.friendsRank ?? '—'}</p>
          </div>
        </div>

        {data.globalRank ? (
          <div className="rounded-xl bg-background/40 p-4">
            <div className="flex justify-between text-sm mb-2">
              <span className="text-text/60">{data.score?.toLocaleString()} XP</span>
              {data.xpToNext ? (
                <span className="text-reward font-semibold">
                  {data.xpToNext} XP to #{data.globalRank - 1}
                </span>
              ) : (
                <span className="text-success font-semibold">#1 🎉</span>
              )}
            </div>
            <ProgressBar percent={progressPercent} />
            {data.above ? (
              <p className="text-xs text-text/40 mt-2">
                Above you: {data.above.username} ({data.above.score?.toLocaleString()} XP)
              </p>
            ) : null}
          </div>
        ) : (
          <p className="text-sm text-text/50">Play levels to appear on the leaderboard!</p>
        )}

        {data.badges?.length ? (
          <div className="flex flex-wrap gap-2 mt-4">
            {data.badges.map((b) => (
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
  );
}
