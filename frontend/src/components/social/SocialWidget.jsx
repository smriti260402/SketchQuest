import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import * as friendApi from '../../services/friendService';

const activityIcon = {
  LEVEL_COMPLETE: '✅',
  XP_EARNED: '⚡',
  ACHIEVEMENT: '🏆',
  DAILY_COMPLETE: '📅',
  FRIEND_ADDED: '🤝',
  CHALLENGE_WON: '⚔️',
};

export default function SocialWidget() {
  const [data, setData] = useState(null);

  useEffect(() => {
    friendApi.fetchSocialStats().then(setData).catch(() => {});
  }, []);

  if (!data) return null;

  const { stats, recentActivity } = data;
  const onlineCount = recentActivity?.filter((a) => a.user?.isOnline).length ?? 0;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-secondary/15 via-card to-primary/10 p-6 card-glow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">👥 Friends</h2>
          <Link to="/friends" className="text-sm text-primary font-semibold hover:underline">
            View All →
          </Link>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-5 text-center text-sm">
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Friends</p>
            <p className="font-bold">{stats.friendsCount}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Requests</p>
            <p className="font-bold text-reward">{stats.pendingRequests}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Active</p>
            <p className="font-bold text-primary">{stats.activeChallenges}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50 text-xs">Win Rate</p>
            <p className="font-bold text-success">{stats.winRate}%</p>
          </div>
        </div>

        {recentActivity?.length ? (
          <div className="space-y-2">
            <p className="text-xs text-text/50 uppercase">Recent Activity</p>
            {recentActivity.slice(0, 3).map((item) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex items-center gap-2 rounded-xl bg-background/40 px-3 py-2 text-sm"
              >
                <span>{activityIcon[item.type] || '📌'}</span>
                <span className="flex-1 truncate">{item.message}</span>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-text/50">
            {stats.friendsCount === 0
              ? 'Add friends to see their activity!'
              : `${onlineCount} friends recently active`}
          </p>
        )}

        <div className="flex gap-2 mt-4">
          <Link to="/friends/search" className="flex-1">
            <button type="button" className="w-full rounded-xl bg-primary/20 border border-primary/30 py-2 text-sm font-semibold hover:bg-primary/30 transition">
              Find Friends
            </button>
          </Link>
          {stats.pendingRequests > 0 ? (
            <Link to="/friends/requests" className="flex-1">
              <button type="button" className="w-full rounded-xl bg-reward/20 border border-reward/30 py-2 text-sm font-semibold hover:bg-reward/30 transition">
                Requests ({stats.pendingRequests})
              </button>
            </Link>
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
