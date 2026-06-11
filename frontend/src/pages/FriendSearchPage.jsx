import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import GameCard from '../components/GameCard';
import Button from '../components/Button';
import * as friendApi from '../services/friendService';

export default function FriendSearchPage() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [searching, setSearching] = useState(false);
  const [sent, setSent] = useState({});
  const [message, setMessage] = useState(null);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (query.length < 2) return;
    setSearching(true);
    setMessage(null);
    try {
      const users = await friendApi.searchUsers(query);
      setResults(users);
    } finally {
      setSearching(false);
    }
  };

  const handleAdd = async (userId) => {
    try {
      await friendApi.sendFriendRequest(userId);
      setSent((s) => ({ ...s, [userId]: true }));
      setMessage('Friend request sent!');
    } catch (err) {
      setMessage(err.response?.data?.error || 'Could not send request');
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/friends" className="text-text/50 hover:text-text text-sm font-semibold">← Friends</Link>
        <h1 className="font-display text-3xl font-bold text-gradient">Find Friends</h1>
      </div>

      <GameCard>
        <form onSubmit={handleSearch} className="flex gap-2">
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by username, email, or player ID..."
            className="flex-1 rounded-xl bg-background/60 border border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-primary/50"
          />
          <Button type="submit" variant="primary" loading={searching}>Search</Button>
        </form>
        <p className="text-xs text-text/40 mt-2">Search by username, email, or player ID</p>
      </GameCard>

      {message ? (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center text-sm text-primary font-semibold">
          {message}
        </motion.p>
      ) : null}

      <AnimatePresence>
        {results.map((user, i) => (
          <motion.div
            key={user.id}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.05 }}
          >
            <GameCard className="flex items-center gap-4">
              <img src={user.avatar} alt="" className="h-14 w-14 rounded-2xl border-2 border-primary/30" />
              <div className="flex-1 min-w-0">
                <p className="font-bold truncate">{user.username}</p>
                <p className="text-sm text-text/50">Level {user.playerLevel}</p>
              </div>
              {user.isFriend ? (
                <span className="text-sm text-success font-semibold">Friends ✓</span>
              ) : user.requestPending ? (
                <span className="text-sm text-text/50">
                  {user.requestSentByMe ? 'Request Sent' : 'Pending'}
                </span>
              ) : sent[user.id] ? (
                <motion.span initial={{ scale: 0.8 }} animate={{ scale: 1 }} className="text-sm text-primary font-semibold">
                  Request Sent ✓
                </motion.span>
              ) : (
                <Button variant="reward" size="sm" onClick={() => handleAdd(user.id)}>
                  Add Friend
                </Button>
              )}
            </GameCard>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}
