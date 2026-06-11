import { motion } from 'framer-motion';
import { getDifficultyStyle } from '../../constants/game';

export default function DifficultyBadge({ difficulty }) {
  const style = getDifficultyStyle(difficulty);
  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-bold uppercase tracking-wider ${style.color}`}
    >
      {style.label}
    </motion.span>
  );
}
