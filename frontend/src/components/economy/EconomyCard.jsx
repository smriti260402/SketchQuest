import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProgressBar from '../ProgressBar';
import StatBadge from '../StatBadge';

export default function EconomyCard({ wallet, user, hintStats }) {
  const w = wallet || user;
  if (!w) return null;

  const xpLabel = w.xpNeeded
    ? `${w.xpInLevel ?? w.currentXP} / ${w.xpNeeded} XP`
    : `${w.xp ?? w.currentXP} XP`;

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rounded-3xl border border-white/10 bg-gradient-to-br from-primary/20 via-card to-reward/10 p-6 card-glow">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-text/50">Player Level</p>
            <p className="font-display text-4xl font-bold text-gradient">{w.playerLevel ?? w.level ?? 1}</p>
          </div>
          <Link to="/profile/economy" className="text-sm text-primary font-semibold hover:underline">
            View History →
          </Link>
        </div>

        <div className="mb-6">
          <ProgressBar
            percent={w.progress ?? 0}
            label={xpLabel}
            sublabel={`Level ${(w.playerLevel ?? w.level ?? 1) + 1} next`}
          />
        </div>

        <div className={`grid gap-3 ${hintStats ? 'grid-cols-3' : 'grid-cols-2'}`}>
          <StatBadge icon="🪙" label="Coins" value={(w.coins ?? 0).toLocaleString()} accent="reward" />
          <StatBadge icon="💎" label="Diamonds" value={w.diamonds ?? 0} accent="secondary" />
          {hintStats ? (
            <StatBadge
              icon="💡"
              label="Hints Used"
              value={hintStats.hintsUsed ?? hintStats.totalHintsPurchased ?? 0}
              accent="primary"
            />
          ) : null}
        </div>
      </div>
    </motion.div>
  );
}
