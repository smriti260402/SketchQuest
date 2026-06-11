import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import GameCard from '../components/GameCard';
import Button from '../components/Button';
import Podium from '../components/leaderboard/Podium';
import RankRow from '../components/leaderboard/RankRow';
import MovementBadge from '../components/leaderboard/MovementBadge';
import { useAuth } from '../hooks/useAuth';
import * as lbApi from '../services/leaderboardService';

const GLOBAL_TABS = [
  { id: 'xp', label: 'XP' },
  { id: 'level', label: 'Level' },
  { id: 'coins', label: 'Coins' },
  { id: 'accuracy', label: 'Accuracy' },
];

const PERIOD_TABS = [
  { id: 'global', label: 'Global' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
];

function formatMeScore(me, category) {
  if (!me) return '—';
  if (category === 'accuracy') return `${me.score}%`;
  if (category === 'level') return `Level ${me.score}`;
  return me.score?.toLocaleString?.() ?? me.score;
}

export default function LeaderboardsPage() {
  const { user } = useAuth();
  const [period, setPeriod] = useState('global');
  const [category, setCategory] = useState('xp');
  const [data, setData] = useState(null);
  const [hallOfFame, setHallOfFame] = useState([]);
  const [searchQ, setSearchQ] = useState('');
  const [searchResult, setSearchResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showHof, setShowHof] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      if (period === 'weekly') {
        setData(await lbApi.fetchWeekly());
      } else if (period === 'monthly') {
        setData(await lbApi.fetchMonthly());
      } else {
        setData(await lbApi.fetchLeaderboard(category));
      }
    } finally {
      setLoading(false);
    }
  }, [period, category]);

  useEffect(() => {
    load();
  }, [load]);

  useEffect(() => {
    lbApi.fetchHallOfFame().then(setHallOfFame).catch(() => {});
  }, []);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (searchQ.length < 2) return;
    const result = await lbApi.searchPlayer(searchQ);
    setSearchResult(result);
  };

  const catUpper = category.toUpperCase();
  const entries = data?.entries ?? [];
  const me = data?.me;
  const podium = period === 'global' ? data?.podium : entries.slice(0, 3);

  return (
    <div className="space-y-6 animate-slide-up max-w-3xl mx-auto pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-gradient">Leaderboards</h1>
        <Link to="/leaderboards/friends">
          <Button variant="outline" size="sm">Friends Rankings</Button>
        </Link>
      </div>

      <div className="flex flex-wrap gap-2">
        {PERIOD_TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setPeriod(t.id)}
            className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
              period === t.id
                ? 'bg-reward/25 border border-reward/40 text-reward'
                : 'bg-background/40 border border-white/5 text-text/60 hover:text-text'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {period === 'global' ? (
        <div className="flex flex-wrap gap-2">
          {GLOBAL_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCategory(t.id)}
              className={`rounded-xl px-4 py-2 text-sm font-semibold transition ${
                category === t.id
                  ? 'bg-primary/25 border border-primary/40 text-primary'
                  : 'bg-background/40 border border-white/5 text-text/60'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      ) : null}

      <GameCard className="backdrop-blur-md bg-card/80">
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={searchQ}
            onChange={(e) => setSearchQ(e.target.value)}
            placeholder="Search username or player ID..."
            className="flex-1 rounded-xl bg-background/60 border border-white/10 px-4 py-2.5 text-sm focus:outline-none focus:border-primary/50"
          />
          <Button type="submit" variant="primary" size="sm">Search</Button>
        </form>
        <AnimatePresence>
          {searchResult ? (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-3 rounded-xl bg-background/40 p-4 text-sm"
            >
              <Link to={`/leaderboards/player/${searchResult.user.id}`} className="font-bold hover:text-primary">
                {searchResult.user.username}
              </Link>
              <p className="text-text/50 mt-1">
                XP Rank #{searchResult.ranks.xp ?? '—'} · Level Rank #{searchResult.ranks.level ?? '—'}
              </p>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </GameCard>

      {loading ? (
        <p className="text-center text-text/50 py-12">Loading rankings...</p>
      ) : (
        <>
          {period === 'global' && podium?.length > 0 ? (
            <Podium podium={podium} category={catUpper} />
          ) : null}

          {me ? (
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              className="sticky top-20 z-10 rounded-2xl bg-gradient-to-r from-primary/20 via-card to-reward/20 border border-primary/30 p-4 card-glow"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-text/50 uppercase">Your Rank</p>
                  <p className="font-display text-2xl font-bold">
                    #{me.rank ?? '—'}
                    {me.movement ? (
                      <span className="ml-2 text-base">
                        <MovementBadge movement={me.movement} />
                      </span>
                    ) : null}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-reward">{formatMeScore(me, category)}</p>
                  {me.xpToNext ? (
                    <p className="text-xs text-text/50">
                      {me.xpToNext} needed for #{me.rank - 1}
                    </p>
                  ) : null}
                  {me.message ? <p className="text-xs text-text/50">{me.message}</p> : null}
                </div>
              </div>
              {me.above ? (
                <p className="text-xs text-text/40 mt-2">
                  #{me.above.rank} {me.above.username} — {me.above.score?.toLocaleString?.() ?? me.above.score}
                </p>
              ) : null}
            </motion.div>
          ) : null}

          <div className="space-y-2">
            {entries.map((entry, i) => (
              <RankRow
                key={entry.userId}
                entry={{
                  ...entry,
                  movement: entry.movement ?? (entry.userId === user?.id ? me?.movement : null),
                }}
                category={period === 'global' ? catUpper : 'XP'}
                isMe={entry.userId === user?.id}
                index={i}
              />
            ))}
          </div>

          {period !== 'global' ? (
            <p className="text-center text-xs text-text/40">
              Resets: {data?.resetsOn}
            </p>
          ) : null}
        </>
      )}

      <GameCard glow className="border-reward/20">
        <button
          type="button"
          onClick={() => setShowHof(!showHof)}
          className="w-full flex items-center justify-between font-display text-lg font-bold"
        >
          <span>🌟 Hall of Fame</span>
          <span>{showHof ? '▼' : '▶'}</span>
        </button>
        <AnimatePresence>
          {showHof ? (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="mt-4 space-y-3 overflow-hidden"
            >
              {hallOfFame.map((rec) => (
                <div
                  key={rec.type}
                  className="flex items-center justify-between rounded-xl bg-background/40 px-4 py-3"
                >
                  <div>
                    <p className="text-xs text-text/50 uppercase">{rec.label}</p>
                    <Link
                      to={`/leaderboards/player/${rec.user?.id}`}
                      className="font-semibold hover:text-primary"
                    >
                      {rec.user?.username}
                    </Link>
                  </div>
                  <p className="font-display font-bold text-reward text-lg">
                    {rec.type === 'HIGHEST_ACCURACY' ? `${rec.value}%` : rec.value?.toLocaleString?.() ?? rec.value}
                  </p>
                </div>
              ))}
            </motion.div>
          ) : null}
        </AnimatePresence>
      </GameCard>
    </div>
  );
}
