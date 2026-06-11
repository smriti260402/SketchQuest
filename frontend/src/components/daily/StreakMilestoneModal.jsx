import { motion } from 'framer-motion';
import Button from '../Button';
import Confetti from '../game/Confetti';

export default function StreakMilestoneModal({ milestone, onClaim, loading }) {
  if (!milestone) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <Confetti />
      <motion.div
        initial={{ scale: 0.5 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', damping: 10 }}
        className="w-full max-w-md rounded-3xl bg-gradient-to-br from-orange-500/30 via-card to-reward/30 border-2 border-orange-400/50 p-8 text-center card-glow"
      >
        <motion.span
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 1.2 }}
          className="text-6xl block mb-4"
        >
          🔥
        </motion.span>
        <h2 className="font-display text-3xl font-bold text-gradient mb-2">
          {milestone.milestone}-Day Streak Achieved!
        </h2>
        <p className="text-lg font-bold text-reward mb-1">{milestone.badge}</p>
        <div className="flex justify-center gap-4 my-6 text-sm">
          {milestone.coins ? <span className="font-bold">+{milestone.coins} 🪙</span> : null}
          {milestone.diamonds ? <span className="font-bold">+{milestone.diamonds} 💎</span> : null}
        </div>
        <Button variant="reward" size="lg" className="w-full" loading={loading} onClick={onClaim}>
          Claim Reward
        </Button>
      </motion.div>
    </motion.div>
  );
}
