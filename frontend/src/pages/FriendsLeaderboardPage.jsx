import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import GameCard from '../components/GameCard';
import RankRow from '../components/leaderboard/RankRow';
import { useAuth } from '../hooks/useAuth';
import * as lbApi from '../services/leaderboardService';

const TABS = [
  { id: 'xp', label: 'XP' },
  { id: 'level', label: 'Level' },
  { id: 'coins', label: 'Coins' },
  { id: 'accuracy', label: 'Accuracy' },
];

export default function FriendsLeaderboardPage() {
  const { user } = useAuth();
  const [category, setCategory] = useState('xp');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setData(await lbApi.fetchFriendsLeaderboard(category));
    } finally {
      setLoading(false);
    }
  }, [category]);

  useEffect(() => {
    load();
  }, [load]);

  const catUpper = category.toUpperCase();

  return (
    <div className="space-y-6 animate-slide-up max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/leaderboards" className="text-text/50 hover:text-text text-sm font-semibold">
          ← Leaderboards
        </Link>
        <h1 className="font-display text-3xl font-bold text-gradient">Friends Rankings</h1>
      </div>

      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setCategory(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              category === t.id
                ? 'bg-secondary/25 border border-secondary/40 text-secondary'
                : 'bg-background/40 border border-white/5 text-text/60'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <GameCard>
        {loading ? (
          <p className="text-center text-text/50 py-8">Loading...</p>
        ) : !data?.entries?.length ? (
          <div className="text-center py-8">
            <p className="text-text/50 mb-4">Add friends to compete on the leaderboard!</p>
            <Link to="/friends/search" className="text-primary font-semibold hover:underline">
              Find Friends →
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {data.entries.map((entry, i) => (
              <RankRow
                key={entry.userId}
                entry={entry}
                category={catUpper}
                isMe={entry.userId === user?.id}
                index={i}
              />
            ))}
          </div>
        )}
      </GameCard>
    </div>
  );
}
