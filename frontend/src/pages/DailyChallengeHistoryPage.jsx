import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as dailyService from '../services/dailyChallengeService';

function formatDate(d) {
  return new Date(d).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

export default function DailyChallengeHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    dailyService.fetchHistory(50).then(setHistory).catch(() => setHistory([])).finally(() => setLoading(false));
  }, []);

  return (
    <div className="space-y-8 animate-slide-up max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient">Daily Challenge History</h1>
          <p className="text-text/50">Your past daily quests and rewards</p>
        </div>
        <Link to="/dashboard" className="text-sm text-primary font-semibold hover:underline">
          ← Dashboard
        </Link>
      </div>

      <GameCard>
        {loading ? (
          <LoadingSpinner message="Loading history..." />
        ) : history.length === 0 ? (
          <p className="text-text/50 text-center py-8">No daily challenges yet. Start today&apos;s challenge!</p>
        ) : (
          <ul className="space-y-3">
            {history.map((entry, i) => (
              <motion.li
                key={entry.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.03 }}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-background/40 border border-white/5 px-4 py-3"
              >
                <div>
                  <p className="font-bold capitalize">{entry.word}</p>
                  <p className="text-sm text-text/50">{formatDate(entry.date)}</p>
                </div>
                <div className="text-right text-sm">
                  <p className={entry.result === 'PASSED' ? 'text-success font-bold' : 'text-red-400 font-bold'}>
                    {entry.result}
                  </p>
                  {entry.score ? <p className="text-text/50">Score: {entry.score}</p> : null}
                  <p className="text-xs text-text/40">
                    {entry.rewardClaimed ? '✅ Reward claimed' : entry.completed ? '⏳ Reward pending' : '—'}
                  </p>
                </div>
              </motion.li>
            ))}
          </ul>
        )}
      </GameCard>
    </div>
  );
}
