import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { RefreshCw, Lightbulb } from 'lucide-react';
import Button from '../Button';

export default function FailureModal({ result, onRetry }) {
  if (!result) return null;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-midnight/80 backdrop-blur-md"
    >
      <motion.div
        initial={{ scale: 0.94, y: 20 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: 'spring', damping: 24 }}
        className="w-full max-w-md panel-elevated p-8"
      >
        <div className="text-center mb-6">
          <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Lightbulb size={28} strokeWidth={1.5} />
          </div>
          <h2 className="font-display text-2xl font-bold mb-2">Not quite — keep refining</h2>
          <p className="text-muted text-sm">Every attempt sharpens your skill. The AI has feedback for you.</p>
        </div>

        {result.confidence > 0 && (
          <div className="panel p-4 mb-4">
            <p className="text-xs text-muted uppercase tracking-wider mb-2">AI Prediction</p>
            <p className="font-semibold capitalize text-lg">{result.prediction}</p>
            <p className="text-primary text-sm font-medium mt-1">{result.confidence}% confidence</p>
          </div>
        )}

        {result.aiFeedback && (
          <div className="panel p-4 mb-4 border-primary/20">
            <p className="text-xs text-primary font-medium uppercase tracking-wider mb-1">AI Feedback</p>
            <p className="text-sm text-text/90">{result.aiFeedback}</p>
          </div>
        )}

        <div className="panel p-4 mb-6 text-center border-accent/20">
          <p className="text-xs text-muted mb-1">Correct Answer</p>
          <p className="font-display text-xl font-bold text-accent uppercase tracking-wide">
            {result.correctWord}
          </p>
        </div>

        <div className="flex flex-col gap-3">
          <Button variant="primary" size="lg" onClick={onRetry}>
            <RefreshCw size={18} /> Try Again
          </Button>
          <Link to="/dashboard">
            <Button variant="ghost" size="lg" className="w-full">
              Back to Mission Control
            </Button>
          </Link>
        </div>
      </motion.div>
    </motion.div>
  );
}
