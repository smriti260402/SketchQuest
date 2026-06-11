import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import MovementBadge from './MovementBadge';

function formatScore(score, category) {
  if (category === 'ACCURACY') return `${score}%`;
  if (category === 'LEVEL') return `Lv ${score}`;
  return score?.toLocaleString?.() ?? score;
}

export default function RankRow({ entry, category, isMe, index }) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -12 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.03 }}
      className={`flex items-center gap-3 sm:gap-4 rounded-2xl px-4 py-3 border transition-all hover:bg-white/5 ${
        isMe
          ? 'bg-primary/15 border-primary/40 card-glow'
          : 'bg-background/40 border-white/5'
      }`}
    >
      <div className="w-10 text-center shrink-0">
        <span className="font-display font-bold text-lg text-text/70">#{entry.rank}</span>
        <MovementBadge movement={entry.movement} />
      </div>
      <Link to={`/leaderboards/player/${entry.userId}`} className="flex items-center gap-3 flex-1 min-w-0 group">
        <img
          src={entry.avatar}
          alt=""
          className="h-11 w-11 rounded-xl border-2 border-white/10 group-hover:border-primary/40 transition"
        />
        <div className="min-w-0">
          <p className="font-semibold truncate group-hover:text-primary transition">
            {entry.username}
            {isMe ? <span className="text-primary text-xs ml-1">(You)</span> : null}
          </p>
          <p className="text-xs text-text/50">Player Lv {entry.playerLevel}</p>
        </div>
      </Link>
      <p className="font-display font-bold text-reward shrink-0">
        {formatScore(entry.score, category)}
      </p>
    </motion.div>
  );
}
