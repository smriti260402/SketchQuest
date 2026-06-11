import { motion } from 'framer-motion';
import Button from '../Button';
import ProgressBar from '../ProgressBar';

export default function AchievementCard({ achievement, onClaim, claiming }) {
  const { status, isRare } = achievement;
  const locked = status === 'locked';
  const completed = status === 'completed';
  const claimed = status === 'claimed';

  return (
    <motion.div
      layout
      whileHover={{ scale: locked ? 1 : 1.02 }}
      transition={{ duration: 0.15 }}
      className={`panel p-5 ${
        locked
          ? 'opacity-60'
          : completed || claimed
            ? 'border-primary/30 glow-blue'
            : ''
      } ${isRare && !locked ? 'ring-1 ring-accent/30' : ''}`}
    >
      <div className="flex items-start gap-4">
        <span className={`text-3xl ${locked ? 'grayscale opacity-40' : ''}`}>
          {achievement.badgeIcon}
        </span>
        <div className="flex-1 min-w-0">
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <h3 className="font-display font-bold text-sm">{achievement.name}</h3>
            {isRare && (
              <span className="text-[10px] uppercase font-semibold px-2 py-0.5 rounded-full bg-accent/15 text-accent">
                Rare
              </span>
            )}
          </div>
          <p className="text-sm text-muted mb-3">{achievement.description}</p>

          {!claimed && (
            <div className="mb-3">
              <div className="flex justify-between text-xs mb-1">
                <span className="text-muted">Progress</span>
                <span className="font-medium">
                  {Math.min(achievement.progress, achievement.requirementValue)} / {achievement.requirementValue}
                </span>
              </div>
              <ProgressBar
                percent={(achievement.progress / achievement.requirementValue) * 100}
                showGlow={!locked}
              />
            </div>
          )}

          <div className="flex flex-wrap gap-2 text-xs">
            {achievement.rewardXp > 0 && <span className="text-primary">+{achievement.rewardXp} XP</span>}
            {achievement.rewardCoins > 0 && <span className="text-warning">+{achievement.rewardCoins} coins</span>}
            {achievement.rewardDiamonds > 0 && <span className="text-accent">+{achievement.rewardDiamonds} gems</span>}
          </div>

          {completed && (
            <Button variant="accent" size="sm" className="mt-3" onClick={() => onClaim(achievement.id)} loading={claiming === achievement.id}>
              Claim Reward
            </Button>
          )}
          {claimed && <p className="text-success text-xs font-medium mt-3">Claimed</p>}
        </div>
      </div>
    </motion.div>
  );
}
