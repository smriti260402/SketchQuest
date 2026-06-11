import { motion } from 'framer-motion';

export default function ProgressBar({ percent = 0, className = '', showGlow = true }) {
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div className={`h-2 rounded-full bg-surface overflow-hidden ${className}`}>
      <motion.div
        className={`h-full rounded-full bg-gradient-to-r from-primary via-secondary to-accent ${showGlow ? 'glow-blue' : ''}`}
        initial={{ width: 0 }}
        animate={{ width: `${clamped}%` }}
        transition={{ duration: 0.5, ease: [0.25, 0.1, 0.25, 1] }}
      />
    </div>
  );
}
