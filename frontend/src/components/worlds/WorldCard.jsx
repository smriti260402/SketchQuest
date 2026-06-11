import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import ProgressBar from '../ProgressBar';

export default function WorldCard({ world, index }) {
  const content = (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.1 }}
      whileHover={world.unlocked ? { scale: 1.02 } : {}}
      className={`relative overflow-hidden rounded-3xl border-2 p-6 min-h-[220px] flex flex-col justify-between transition-all ${
        world.unlocked
          ? `bg-gradient-to-br ${world.gradient || 'from-primary/20 to-card'} border-white/10 card-glow cursor-pointer`
          : 'bg-card/60 border-white/5 opacity-70 cursor-not-allowed'
      }`}
    >
      {!world.unlocked ? (
        <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm z-10 rounded-3xl">
          <span className="text-4xl">🔒</span>
        </div>
      ) : null}

      <div>
        <div className="flex justify-between items-start mb-4">
          <span className="text-4xl">{world.emoji}</span>
          {world.isComplete ? (
            <span className="rounded-full bg-reward/20 text-reward px-3 py-1 text-xs font-bold">COMPLETE</span>
          ) : null}
        </div>
        <h3 className="font-display text-2xl font-bold">{world.name}</h3>
        <p className="text-text/50 text-sm mt-1 line-clamp-2">{world.description}</p>
        <div className="flex gap-2 mt-3">
          {(world.art || []).slice(0, 5).map((emoji) => (
            <span key={emoji} className="text-xl opacity-80">
              {emoji}
            </span>
          ))}
        </div>
      </div>

      <div className="mt-6">
        <div className="flex justify-between text-sm mb-2">
          <span className="text-text/60">
            {world.completedLevels} / {world.totalLevels} Levels
          </span>
          <span className="font-bold text-primary">{world.progressPercent}%</span>
        </div>
        <ProgressBar percent={world.progressPercent} animated />
      </div>
    </motion.div>
  );

  return world.unlocked ? <Link to={`/world/${world.id}`}>{content}</Link> : content;
}
