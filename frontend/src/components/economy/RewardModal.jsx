import { motion } from 'framer-motion';
import Button from '../Button';
import AnimatedNumber from './AnimatedNumber';

export default function RewardModal({ economy, onContinue }) {
  if (!economy?.rewards) return null;

  const { rewards } = economy;
  const lines = [
    { type: 'XP', icon: '⚡', label: 'Level Complete', amount: rewards.baseXp, color: 'text-primary' },
    ...rewards.bonuses.filter((b) => b.type === 'XP').map((b) => ({ ...b, icon: '✨', color: 'text-secondary' })),
    { type: 'COINS', icon: '🪙', label: 'Coins Earned', amount: rewards.baseCoins, color: 'text-reward' },
    ...rewards.bonuses.filter((b) => b.type === 'COINS').map((b) => ({ ...b, icon: '💫', color: 'text-reward' })),
  ];

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
    >
      <motion.div
        initial={{ scale: 0.7, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 14 }}
        className="w-full max-w-md rounded-3xl bg-gradient-to-br from-primary/25 via-card to-reward/20 border-2 border-reward/40 p-8 text-center card-glow"
      >
        <motion.span
          animate={{ rotate: [0, 15, -15, 0], scale: [1, 1.1, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-6xl block mb-4"
        >
          🎁
        </motion.span>
        <h2 className="font-display text-3xl font-bold text-gradient mb-6">Rewards Earned!</h2>

        <div className="space-y-3 mb-8">
          {lines.map((line, i) => (
            <motion.div
              key={`${line.label}-${i}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.15 * i }}
              className="flex items-center justify-between rounded-2xl bg-background/50 px-4 py-3"
            >
              <span className="flex items-center gap-2 text-sm">
                <span>{line.icon}</span>
                {line.label}
              </span>
              <span className={`font-bold text-lg ${line.color}`}>
                +<AnimatedNumber value={line.amount} />
              </span>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-2 mb-6 text-sm">
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50">Total XP</p>
            <p className="font-bold text-primary">+{rewards.totalXp}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50">Total Coins</p>
            <p className="font-bold text-reward">+{rewards.totalCoins}</p>
          </div>
          <div className="rounded-xl bg-background/40 p-2">
            <p className="text-text/50">Score</p>
            <p className="font-bold">{economy.score ?? '—'}</p>
          </div>
        </div>

        <Button variant="reward" size="lg" className="w-full" onClick={onContinue}>
          Collect Rewards →
        </Button>
      </motion.div>
    </motion.div>
  );
}
