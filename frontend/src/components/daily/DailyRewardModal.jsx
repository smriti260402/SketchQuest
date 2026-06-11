import { motion } from 'framer-motion';
import Button from '../Button';
import AnimatedNumber from '../economy/AnimatedNumber';
import Confetti from '../game/Confetti';

export default function DailyRewardModal({ rewards, onClaim, loading }) {
  if (!rewards) return null;

  const lines = [
    { icon: '🪙', label: 'Coins', amount: rewards.coins, color: 'text-reward' },
    { icon: '💎', label: 'Diamonds', amount: rewards.diamonds, color: 'text-secondary' },
    { icon: '⚡', label: 'XP', amount: rewards.xp, color: 'text-primary' },
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <Confetti />
      <motion.div
        initial={{ scale: 0.7, y: 40 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 14 }}
        className="w-full max-w-md rounded-3xl bg-gradient-to-br from-reward/30 via-card to-primary/30 border-2 border-reward/50 p-8 text-center card-glow"
      >
        <motion.span
          animate={{ rotate: [0, 10, -10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-6xl block mb-4"
        >
          🌟
        </motion.span>
        <h2 className="font-display text-3xl font-bold text-gradient mb-6">Daily Challenge Complete!</h2>

        <div className="space-y-3 mb-8">
          {lines.map((line, i) => (
            <motion.div
              key={line.label}
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: i * 0.1 }}
              className="flex items-center justify-between rounded-2xl bg-background/50 px-4 py-3"
            >
              <span className="flex items-center gap-2">
                <span>{line.icon}</span>
                {line.label}
              </span>
              <span className={`font-bold text-lg ${line.color}`}>
                +<AnimatedNumber value={line.amount} />
              </span>
            </motion.div>
          ))}
        </div>

        <Button variant="reward" size="lg" className="w-full" loading={loading} onClick={onClaim}>
          Claim Rewards 🎁
        </Button>
      </motion.div>
    </motion.div>
  );
}
