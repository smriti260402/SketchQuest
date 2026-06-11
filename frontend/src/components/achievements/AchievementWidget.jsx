import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProgressBar from '../ProgressBar';

export default function AchievementWidget({ widget, stats }) {
  if (!widget && !stats) return null;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-success/15 via-card to-primary/10 p-6 card-glow">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">🏆 Achievements</h2>
          <Link to="/achievements" className="text-sm text-primary font-semibold hover:underline">
            View All →
          </Link>
        </div>

        {stats ? (
          <div className="grid grid-cols-3 gap-2 mb-5 text-center text-sm">
            <div className="rounded-xl bg-background/40 p-2">
              <p className="text-text/50 text-xs">Unlocked</p>
              <p className="font-bold">{stats.unlocked}/{stats.total}</p>
            </div>
            <div className="rounded-xl bg-background/40 p-2">
              <p className="text-text/50 text-xs">Completion</p>
              <p className="font-bold text-primary">{stats.completionRate}%</p>
            </div>
            <div className="rounded-xl bg-background/40 p-2">
              <p className="text-text/50 text-xs">To Claim</p>
              <p className="font-bold text-reward">{stats.pendingClaim ?? 0}</p>
            </div>
          </div>
        ) : null}

        {widget?.recent ? (
          <div className="rounded-xl bg-background/40 p-3 mb-4">
            <p className="text-xs text-text/50 uppercase mb-1">Recent</p>
            <p className="font-bold flex items-center gap-2">
              <span>{widget.recent.badgeIcon}</span> {widget.recent.name}
            </p>
          </div>
        ) : null}

        {widget?.next ? (
          <div>
            <p className="text-xs text-text/50 uppercase mb-2">Next Achievement</p>
            <p className="font-bold mb-1 flex items-center gap-2">
              <span>{widget.next.badgeIcon}</span> {widget.next.name}
            </p>
            <ProgressBar
              percent={widget.next.progressPercent}
              label={`${Math.min(widget.next.progress, widget.next.requirementValue)} / ${widget.next.requirementValue}`}
            />
          </div>
        ) : (
          <p className="text-sm text-text/50">All achievements unlocked! 🎉</p>
        )}
      </div>
    </motion.div>
  );
}
