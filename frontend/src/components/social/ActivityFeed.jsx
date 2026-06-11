import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const activityIcon = {
  LEVEL_COMPLETE: '✅',
  XP_EARNED: '⚡',
  ACHIEVEMENT: '🏆',
  DAILY_COMPLETE: '📅',
  FRIEND_ADDED: '🤝',
  CHALLENGE_WON: '⚔️',
};

function formatTime(date) {
  const d = new Date(date);
  const now = new Date();
  const diff = now - d;
  if (diff < 3600000) return `${Math.floor(diff / 60000)}m ago`;
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}h ago`;
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export default function ActivityFeed({ activities, collapsible = false }) {
  const [open, setOpen] = useState(!collapsible);

  if (!activities?.length) {
    return <p className="text-sm text-text/50 text-center py-4">No recent activity from friends.</p>;
  }

  const content = (
    <div className="space-y-2">
      <AnimatePresence>
        {activities.map((item, i) => (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
            className="flex items-start gap-3 rounded-2xl bg-background/40 border border-white/5 px-4 py-3"
          >
            <img
              src={item.user?.avatar}
              alt=""
              className="h-10 w-10 rounded-full border-2 border-primary/30 shrink-0"
            />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{item.message}</p>
              <p className="text-xs text-text/40 mt-0.5">{formatTime(item.createdAt)}</p>
            </div>
            <span className="text-lg shrink-0">{activityIcon[item.type] || '📌'}</span>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );

  if (!collapsible) return content;

  return (
    <div>
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between text-sm font-semibold text-text/70 mb-3"
      >
        Activity Feed
        <span>{open ? '▼' : '▶'}</span>
      </button>
      <AnimatePresence>{open ? <motion.div initial={{ height: 0 }} animate={{ height: 'auto' }} exit={{ height: 0 }}>{content}</motion.div> : null}</AnimatePresence>
    </div>
  );
}
