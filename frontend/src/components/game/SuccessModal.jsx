import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trophy, ArrowRight } from 'lucide-react';
import Button from '../Button';
import ParticleBurst from '../design/ParticleBurst';

export default function SuccessModal({ result, onClose }) {
  if (!result) return null;

  const breakdown = result.scoreBreakdown;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.92, y: 24 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 22, stiffness: 280 }}
        className="relative w-full max-w-md panel-elevated p-8 text-center max-h-[90vh] overflow-y-auto"
      >
        <ParticleBurst active />

        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.15, type: 'spring' }}
          className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-success/15 text-success"
        >
          <Trophy size={32} strokeWidth={1.5} />
        </motion.div>

        <h2 className="font-display text-2xl font-bold mb-1">Challenge Complete</h2>
        {result.nextLevelNumber ? (
          <p className="text-success text-sm font-medium mb-6">Level {result.nextLevelNumber} unlocked</p>
        ) : (
          <p className="text-muted text-sm mb-6">Excellent work</p>
        )}

        {breakdown ? (
          <div className="panel p-4 mb-6 text-left space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-muted">Base Score</span>
              <span className="font-semibold text-primary">{breakdown.baseScore}</span>
            </div>
            {breakdown.hintPenalties > 0 && (
              <div className="flex justify-between">
                <span className="text-muted">Hint Penalties</span>
                <span className="font-semibold text-error">-{breakdown.hintPenalties}</span>
              </div>
            )}
            <div className="flex justify-between pt-2 border-t border-border">
              <span className="font-medium">Final Score</span>
              <span className="font-display font-bold text-lg text-accent">{breakdown.finalScore}</span>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 mb-6">
            <div className="panel p-3">
              <p className="text-xs text-muted">Confidence</p>
              <p className="font-display text-xl font-bold text-primary">{result.confidence}%</p>
            </div>
            <div className="panel p-3">
              <p className="text-xs text-muted">Score</p>
              <p className="font-display text-xl font-bold text-accent">{result.score}</p>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-3">
          {result.nextLevelId ? (
            <Link to={`/play/${result.nextLevelId}`} onClick={onClose}>
              <Button variant="primary" size="lg" className="w-full">
                Next Level <ArrowRight size={18} />
              </Button>
            </Link>
          ) : null}
          <Link to="/dashboard" onClick={onClose}>
            <Button variant="outline" size="lg" className="w-full">
              Return to Mission Control
            </Button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
