import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import * as friendApi from '../services/friendService';

function formatDate(date) {
  return new Date(date).toLocaleDateString(undefined, { month: 'long', day: 'numeric' });
}

export default function ChallengeHistoryPage() {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    friendApi.fetchChallengeHistory().then(setHistory).finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingSpinner message="Loading history..." />;

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/friends" className="text-text/50 hover:text-text text-sm font-semibold">← Friends</Link>
        <h1 className="font-display text-3xl font-bold text-gradient">Challenge History</h1>
      </div>

      <GameCard>
        {history.length === 0 ? (
          <p className="text-center text-text/50 py-8">No completed challenges yet</p>
        ) : (
          <div className="space-y-3">
            {history.map((item, i) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.04 }}
                className="rounded-2xl bg-background/40 p-4 grid grid-cols-2 sm:grid-cols-4 gap-2 text-sm"
              >
                <div>
                  <p className="text-xs text-text/40 uppercase">Code</p>
                  <p className="font-mono font-bold text-reward">{item.challengeCode}</p>
                </div>
                <div>
                  <p className="text-xs text-text/40 uppercase">Opponent</p>
                  <p className="font-semibold">vs {item.opponent}</p>
                </div>
                <div>
                  <p className="text-xs text-text/40 uppercase">Result</p>
                  <p className={`font-bold ${item.result === 'Won' ? 'text-success' : item.result === 'Lost' ? 'text-danger' : 'text-text/60'}`}>
                    {item.result}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-text/40 uppercase">Score</p>
                  <p className="font-bold">{item.score}</p>
                  <p className="text-xs text-text/40">{formatDate(item.date)}</p>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </GameCard>
    </div>
  );
}
