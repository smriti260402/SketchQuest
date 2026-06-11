import { motion } from 'framer-motion';
import Button from '../Button';
import Confetti from '../game/Confetti';

export default function AchievementUnlockModal({ achievement, onClaim, onLater, claiming }) {
  if (!achievement) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[75] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      {achievement.isRare ? <Confetti /> : null}
      <motion.div
        initial={{ scale: 0.6, rotate: -5 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 12 }}
        className={`w-full max-w-md rounded-3xl border-2 p-8 text-center card-glow ${
          achievement.isRare
            ? 'bg-gradient-to-br from-reward/30 via-card to-primary/30 border-reward/60'
            : 'bg-gradient-to-br from-primary/25 via-card to-success/20 border-success/40'
        }`}
      >
        <p className="text-sm uppercase tracking-widest text-reward font-bold mb-2">Achievement Unlocked</p>
        <motion.span
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-7xl block mb-4"
        >
          {achievement.badgeIcon}
        </motion.span>
        <h2 className="font-display text-3xl font-bold text-gradient mb-2">{achievement.name}</h2>
        <p className="text-text/60 mb-6">{achievement.description}</p>

        <div className="rounded-2xl bg-background/50 p-4 mb-6 text-sm">
          <p className="text-text/50 mb-1">Reward</p>
          <p className="font-bold text-lg">
            {achievement.rewardCoins > 0 ? `+${achievement.rewardCoins} Coins` : ''}
            {achievement.rewardDiamonds > 0 ? ` · +${achievement.rewardDiamonds} Diamonds` : ''}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button variant="reward" size="lg" loading={claiming} onClick={onClaim}>
            Claim Reward
          </Button>
          <Button variant="ghost" size="lg" onClick={onLater}>
            Claim Later
          </Button>
        </div>
      </motion.div>
    </motion.div>
  );
}
