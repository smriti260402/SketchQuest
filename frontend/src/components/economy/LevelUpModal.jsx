import { motion } from 'framer-motion';
import Button from '../Button';
import Confetti from '../game/Confetti';

export default function LevelUpModal({ levelUp, onClose }) {
  if (!levelUp) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
    >
      <Confetti />
      <motion.div
        initial={{ scale: 0.5, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: 'spring', damping: 10 }}
        className="w-full max-w-md rounded-3xl bg-gradient-to-br from-secondary/40 via-card to-primary/40 border-2 border-secondary p-10 text-center card-glow"
      >
        <motion.p
          animate={{ scale: [1, 1.15, 1] }}
          transition={{ repeat: Infinity, duration: 1.5 }}
          className="text-sm font-bold uppercase tracking-[0.3em] text-secondary mb-2"
        >
          Level Up
        </motion.p>
        <h2 className="font-display text-5xl font-bold text-gradient mb-4">LEVEL UP!</h2>
        <p className="text-2xl font-bold mb-2">
          Level {levelUp.from} → Level {levelUp.to}
        </p>
        <p className="text-text/60 mb-8">
          {levelUp.currentXP} XP · {levelUp.progress}% to next level
        </p>
        <Button variant="primary" size="lg" className="w-full" onClick={onClose}>
          Awesome! 🚀
        </Button>
      </motion.div>
    </motion.div>
  );
}
