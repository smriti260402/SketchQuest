import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import DifficultyBadge from '../game/DifficultyBadge';

const STATE_STYLES = {
  locked: 'bg-slate-700/50 border-slate-600 text-slate-500 cursor-not-allowed',
  unlocked: 'bg-card border-primary/40 text-text hover:scale-110 cursor-pointer',
  current: 'bg-gradient-to-br from-primary to-secondary border-reward text-white scale-110 ring-4 ring-reward/40 cursor-pointer animate-pulse-glow',
  completed: 'bg-success/20 border-success/50 text-success cursor-pointer',
  perfect: 'bg-reward/20 border-reward/50 text-reward cursor-pointer',
};

const STATE_ICON = {
  locked: '🔒',
  unlocked: '',
  current: '▶',
  completed: '✓',
  perfect: '⭐',
};

export default function LevelNode({ level, onLockedClick }) {
  const isPlayable = level.state !== 'locked';
  const inner = (
    <motion.div
      whileHover={isPlayable ? { scale: 1.08 } : {}}
      whileTap={isPlayable ? { scale: 0.95 } : {}}
      onClick={!isPlayable ? onLockedClick : undefined}
      className={`relative flex flex-col items-center justify-center w-16 h-16 sm:w-20 sm:h-20 rounded-2xl border-2 font-display font-bold text-lg transition-all shadow-lg ${STATE_STYLES[level.state]}`}
    >
      {STATE_ICON[level.state] ? (
        <span className="text-xl">{STATE_ICON[level.state]}</span>
      ) : (
        level.inWorldIndex
      )}
      {level.state === 'current' ? (
        <span className="absolute -top-2 -right-2 h-4 w-4 rounded-full bg-reward animate-ping" />
      ) : null}
    </motion.div>
  );

  return (
    <div className="flex flex-col items-center gap-1">
      {isPlayable ? <Link to={`/play/${level.id}`}>{inner}</Link> : inner}
      {level.state === 'current' ? (
        <span className="hidden sm:block mt-1">
          <DifficultyBadge difficulty={level.difficulty} />
        </span>
      ) : null}
    </div>
  );
}
