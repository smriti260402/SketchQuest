import { motion } from 'framer-motion';
import Button from '../Button';
import { LETTER_REVEAL } from '../../constants/hints';

export default function LetterRevealCard({
  letterMask,
  letterRevealCount,
  maxReveals,
  onReveal,
  loading,
  disabled,
}) {
  const remaining = maxReveals - letterRevealCount;
  const canReveal = remaining > 0 && !disabled;

  return (
    <motion.div
      layout
      className="rounded-2xl border border-secondary/30 bg-secondary/10 p-4"
    >
      <div className="flex items-center justify-between mb-3">
        <p className="font-display font-bold text-sm">Reveal Letter</p>
        <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-secondary/20 text-secondary">
          {LETTER_REVEAL.costLabel}
        </span>
      </div>

      <p className="text-xs text-text/50 mb-2">Word Progress</p>
      <motion.p
        key={letterMask}
        initial={{ scale: 0.95, opacity: 0.5 }}
        animate={{ scale: 1, opacity: 1 }}
        className="font-display text-xl sm:text-2xl font-bold tracking-[0.3em] text-center mb-3 text-gradient"
      >
        {letterMask}
      </motion.p>

      <p className="text-xs text-text/50 text-center mb-3">
        {letterRevealCount}/{maxReveals} reveals used
      </p>

      {canReveal ? (
        <Button variant="secondary" size="sm" className="w-full" loading={loading} onClick={onReveal}>
          Reveal Letter 💎
        </Button>
      ) : (
        <p className="text-xs text-text/40 text-center">
          {remaining <= 0 ? 'Max reveals reached' : 'Unavailable'}
        </p>
      )}
    </motion.div>
  );
}
