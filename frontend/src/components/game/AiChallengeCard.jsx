import { motion } from 'framer-motion';
import DifficultyBadge from './DifficultyBadge';

export default function AiChallengeCard({ game }) {
  if (!game) return null;

  const hintsLeft = game.hintsRemaining ?? 3;

  return (
    <motion.div
      initial={{ opacity: 0, y: -12 }}
      animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl bg-gradient-to-br from-primary/20 via-card/90 to-secondary/20 border-2 border-primary/25 p-6 card-glow backdrop-blur-md"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2">
          <span className="rounded-full bg-primary/25 border border-primary/40 px-3 py-1 text-xs font-bold text-primary uppercase tracking-wider">
            ✨ AI Challenge
          </span>
          {game.aiSource === 'fallback' ? (
            <span className="text-xs text-text/40">(curated)</span>
          ) : null}
          {game.fromCache ? (
            <span className="text-xs text-text/40">cached</span>
          ) : null}
        </div>
        <div className="flex items-center gap-3 text-sm">
          <span className="text-text/50">
            Level <span className="font-bold text-text">{game.level}</span>
          </span>
          <DifficultyBadge difficulty={game.difficulty} />
        </div>
      </div>

      <p className="text-xs font-bold uppercase tracking-widest text-primary mb-2">Your Clue</p>
      <motion.p
        key={game.clue}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="font-display text-xl sm:text-2xl font-bold leading-relaxed text-center"
      >
        &ldquo;{game.clue}&rdquo;
      </motion.p>

      <div className="flex flex-wrap justify-center gap-4 mt-5 text-sm">
        <div className="rounded-xl bg-background/50 px-4 py-2 text-center">
          <p className="text-text/40 text-xs">Hints Left</p>
          <p className="font-bold text-reward">{hintsLeft}</p>
        </div>
        {game.timeLimit ? (
          <div className="rounded-xl bg-background/50 px-4 py-2 text-center">
            <p className="text-text/40 text-xs">Timer</p>
            <p className="font-bold">{Math.floor(game.timeLimit / 60)}:{(game.timeLimit % 60).toString().padStart(2, '0')}</p>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
