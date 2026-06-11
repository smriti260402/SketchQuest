import { motion } from 'framer-motion';
import Button from '../Button';

export default function ChallengeResultModal({ result, onClose }) {
  if (!result) return null;

  const { challengeComplete, waitingForOpponent } = result;

  if (waitingForOpponent) {
    return (
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="rounded-3xl bg-card border border-primary/30 p-8 max-w-md w-full text-center card-glow"
        >
          <p className="text-4xl mb-4">⏳</p>
          <h2 className="font-display text-2xl font-bold mb-2">Score Submitted!</h2>
          <p className="text-text/60 mb-6">Waiting for your opponent to finish...</p>
          <p className="font-display text-3xl font-bold text-gradient mb-6">{result.score}</p>
          <Button variant="primary" onClick={onClose}>Back to Friends</Button>
        </motion.div>
      </div>
    );
  }

  if (!challengeComplete) return null;

  const won = challengeComplete.youWon;
  const tie = challengeComplete.tie;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="rounded-3xl bg-card border border-reward/30 p-8 max-w-md w-full text-center card-glow"
      >
        <motion.p
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ repeat: 2, duration: 0.5 }}
          className="text-5xl mb-4"
        >
          {tie ? '🤝' : won ? '🏆' : '💪'}
        </motion.p>
        <h2 className="font-display text-2xl font-bold mb-1">Challenge Complete</h2>
        <p className="text-text/50 text-sm mb-6">vs {challengeComplete.opponent}</p>

        <div className="grid grid-cols-2 gap-4 mb-6">
          <div className="rounded-2xl bg-primary/20 p-4">
            <p className="text-xs text-text/50 uppercase">You</p>
            <p className="font-display text-3xl font-bold text-primary">{challengeComplete.myScore}</p>
          </div>
          <div className="rounded-2xl bg-secondary/20 p-4">
            <p className="text-xs text-text/50 uppercase">Opponent</p>
            <p className="font-display text-3xl font-bold">{challengeComplete.opponentScore}</p>
          </div>
        </div>

        <p className="font-display text-xl font-bold mb-2">
          Winner: {tie ? 'Tie!' : won ? 'You' : challengeComplete.opponent}
        </p>

        {challengeComplete.rewards ? (
          <p className="text-sm text-reward mb-6">
            +{challengeComplete.rewards.xp} XP
            {challengeComplete.rewards.coins ? ` · +${challengeComplete.rewards.coins} Coins` : ''}
          </p>
        ) : null}

        <Button variant="reward" size="lg" className="w-full" onClick={onClose}>
          Continue
        </Button>
      </motion.div>
    </div>
  );
}
