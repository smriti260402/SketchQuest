import { motion, AnimatePresence } from 'framer-motion';

export default function AchievementToast({ achievement, onDismiss }) {
  return (
    <AnimatePresence>
      {achievement ? (
        <motion.div
          initial={{ opacity: 0, y: -40, x: '-50%' }}
          animate={{ opacity: 1, y: 0, x: '-50%' }}
          exit={{ opacity: 0, y: -20, x: '-50%' }}
          className="fixed top-4 left-1/2 z-[90] w-[calc(100%-2rem)] max-w-sm rounded-2xl bg-card border border-reward/40 px-4 py-3 shadow-2xl card-glow flex items-center gap-3 cursor-pointer"
          onClick={onDismiss}
        >
          <span className="text-3xl">{achievement.badgeIcon}</span>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-reward font-bold uppercase">New Achievement!</p>
            <p className="font-bold truncate">{achievement.name}</p>
          </div>
          <span className="text-text/40">→</span>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
