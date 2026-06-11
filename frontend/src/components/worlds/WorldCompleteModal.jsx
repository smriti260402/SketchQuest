import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import Button from '../Button';
import Confetti from '../game/Confetti';
import AnimatedNumber from '../economy/AnimatedNumber';

export default function WorldCompleteModal({ world, onClose }) {
  if (!world) return null;

  const rewards = world.rewards;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <Confetti />
      <motion.div
        initial={{ scale: 0.7, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 12 }}
        className="w-full max-w-lg rounded-3xl bg-gradient-to-br from-reward/30 via-card to-primary/30 border-2 border-reward p-8 text-center card-glow"
      >
        <motion.span
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="text-7xl block mb-4"
        >
          {world.emoji}
        </motion.span>
        <h2 className="font-display text-4xl font-bold text-gradient mb-2">World Complete!</h2>
        <p className="text-xl font-bold mb-6">{world.name}</p>

        {rewards ? (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-3 gap-3 mb-6"
          >
            <div className="rounded-2xl bg-background/50 p-3">
              <p className="text-xs text-text/50">XP</p>
              <p className="text-xl font-bold text-primary">
                +<AnimatedNumber value={rewards.xp} />
              </p>
            </div>
            <div className="rounded-2xl bg-background/50 p-3">
              <p className="text-xs text-text/50">Coins</p>
              <p className="text-xl font-bold text-reward">
                +<AnimatedNumber value={rewards.coins} />
              </p>
            </div>
            <div className="rounded-2xl bg-background/50 p-3">
              <p className="text-xs text-text/50">Diamonds</p>
              <p className="text-xl font-bold text-secondary">
                +<AnimatedNumber value={rewards.diamonds} />
              </p>
            </div>
          </motion.div>
        ) : null}

        <div className="grid grid-cols-3 gap-3 mb-8">
          <div className="rounded-2xl bg-background/50 p-3">
            <p className="text-xs text-text/50">Levels</p>
            <p className="text-xl font-bold">20/20</p>
          </div>
          <div className="rounded-2xl bg-background/50 p-3">
            <p className="text-xs text-text/50">Avg Score</p>
            <p className="text-xl font-bold text-primary">{world.stats?.avgScore ?? 0}</p>
          </div>
          <div className="rounded-2xl bg-background/50 p-3">
            <p className="text-xs text-text/50">Best Accuracy</p>
            <p className="text-xl font-bold text-success">{world.stats?.bestAccuracy ?? 0}%</p>
          </div>
        </div>

        {world.unlockedNext ? (
          <p className="text-reward font-bold mb-4 animate-pulse">🎉 {world.unlockedNext} is now unlocked!</p>
        ) : null}

        <div className="flex flex-col gap-3">
          <Link to="/worlds" onClick={onClose}>
            <Button variant="reward" size="lg" className="w-full">
              World Map
            </Button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
