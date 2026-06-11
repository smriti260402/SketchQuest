import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import LoadingSpinner from '../components/LoadingSpinner';
import EconomyCard from '../components/economy/EconomyCard';
import { useAuth } from '../hooks/useAuth';
import * as economyService from '../services/economyService';

const TYPE_META = {
  XP: { icon: '⚡', color: 'text-primary' },
  COINS: { icon: '🪙', color: 'text-reward' },
  DIAMONDS: { icon: '💎', color: 'text-secondary' },
};

function formatDate(iso) {
  return new Date(iso).toLocaleString(undefined, {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export default function EconomyHistoryPage() {
  const { user, progress } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    economyService
      .fetchTransactions(100)
      .then(setTransactions)
      .catch(() => setTransactions([]))
      .finally(() => setLoading(false));
  }, []);

  if (!user) return null;

  return (
    <div className="space-y-8 animate-slide-up max-w-3xl mx-auto">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-gradient">Economy History</h1>
          <p className="text-text/50">Every reward you&apos;ve earned on your quest</p>
        </div>
        <Link to="/profile" className="text-sm text-primary font-semibold hover:underline">
          ← Profile
        </Link>
      </div>

      <EconomyCard wallet={progress} user={user} />

      <GameCard>
        <h2 className="font-display text-xl font-bold mb-6">Recent Transactions</h2>
        {loading ? (
          <LoadingSpinner message="Loading history..." />
        ) : transactions.length === 0 ? (
          <p className="text-text/50 text-center py-8">Complete levels to start earning rewards!</p>
        ) : (
          <ul className="space-y-3">
            {transactions.map((tx, i) => {
              const meta = TYPE_META[tx.rewardType] || TYPE_META.XP;
              return (
                <motion.li
                  key={tx.id}
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center justify-between gap-4 rounded-2xl bg-background/40 border border-white/5 px-4 py-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-2xl">{meta.icon}</span>
                    <div className="min-w-0">
                      <p className={`font-bold ${meta.color}`}>+{tx.amount} {tx.rewardType}</p>
                      <p className="text-sm text-text/60 truncate">{tx.description}</p>
                    </div>
                  </div>
                  <span className="text-xs text-text/40 shrink-0">{formatDate(tx.createdAt)}</span>
                </motion.li>
              );
            })}
          </ul>
        )}
      </GameCard>
    </div>
  );
}
