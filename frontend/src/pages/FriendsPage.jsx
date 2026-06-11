import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import Button from '../components/Button';
import ActivityFeed from '../components/social/ActivityFeed';
import * as friendApi from '../services/friendService';

function FriendCard({ friend, onChallenge, onRemove, busy }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="rounded-2xl bg-card border border-white/10 p-4 flex flex-col sm:flex-row items-center gap-4"
    >
      <Link to={`/friends/${friend.id}`} className="flex items-center gap-3 flex-1 min-w-0">
        <div className="relative shrink-0">
          <img src={friend.avatar} alt="" className="h-14 w-14 rounded-2xl border-2 border-primary/30" />
          <span
            className={`absolute bottom-0 right-0 h-3.5 w-3.5 rounded-full border-2 border-card ${
              friend.isOnline ? 'bg-success' : 'bg-text/30'
            }`}
          />
        </div>
        <div className="min-w-0">
          <p className="font-bold truncate">{friend.username}</p>
          <p className="text-sm text-text/50">Level {friend.playerLevel}</p>
          <p className="text-xs text-text/40">{friend.isOnline ? 'Online' : 'Offline'}</p>
        </div>
      </Link>
      <div className="flex gap-2 w-full sm:w-auto">
        <Button variant="reward" size="sm" disabled={busy} onClick={() => onChallenge(friend.id)}>
          Challenge
        </Button>
        <Button variant="ghost" size="sm" disabled={busy} onClick={() => onRemove(friend.id)}>
          Remove
        </Button>
      </div>
    </motion.div>
  );
}

export default function FriendsPage() {
  const navigate = useNavigate();
  const [friends, setFriends] = useState([]);
  const [activity, setActivity] = useState([]);
  const [invites, setInvites] = useState([]);
  const [active, setActive] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);

  const refresh = useCallback(async () => {
    try {
      const [f, a, n, act] = await Promise.all([
        friendApi.fetchFriends(),
        friendApi.fetchActivity(),
        friendApi.fetchNotifications(),
        friendApi.fetchActiveChallenges(),
      ]);
      setFriends(f);
      setActivity(a);
      setInvites(n.challengeInvites || []);
      setActive(act);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleChallenge = async (opponentId) => {
    setBusy(opponentId);
    setMessage(null);
    try {
      const { challenge } = await friendApi.createChallenge(opponentId);
      setMessage(`Challenge sent! Code: ${challenge.challengeCode}`);
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to create challenge');
    } finally {
      setBusy(null);
    }
  };

  const handleRemove = async (friendId) => {
    if (!window.confirm('Remove this friend?')) return;
    setBusy(friendId);
    try {
      await friendApi.removeFriend(friendId);
      await refresh();
    } finally {
      setBusy(null);
    }
  };

  const handleAcceptInvite = async (challengeId) => {
    setBusy(challengeId);
    try {
      await friendApi.acceptChallenge(challengeId);
      navigate(`/friends/challenge/${challengeId}`);
    } finally {
      setBusy(null);
    }
  };

  const handleDeclineInvite = async (challengeId) => {
    setBusy(challengeId);
    try {
      await friendApi.declineChallenge(challengeId);
      await refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-3xl mx-auto">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-display text-3xl font-bold text-gradient">Friends</h1>
        <div className="flex flex-wrap gap-2">
          <Link to="/friends/search">
            <Button variant="primary" size="sm">Find Friends</Button>
          </Link>
          <Link to="/friends/requests">
            <Button variant="outline" size="sm">Requests</Button>
          </Link>
          <Link to="/friends/challenges/history">
            <Button variant="ghost" size="sm">History</Button>
          </Link>
        </div>
      </div>

      {message ? (
        <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-sm text-primary font-semibold text-center">
          {message}
        </motion.p>
      ) : null}

      {active.length > 0 ? (
        <GameCard glow className="border-primary/30">
          <h2 className="font-display text-lg font-bold mb-4">🎮 Active Challenges</h2>
          <div className="space-y-3">
            {active.map((ch) => (
              <div key={ch.id} className="flex flex-col sm:flex-row items-center justify-between gap-3 rounded-2xl bg-background/40 p-4">
                <div>
                  <p className="font-mono text-reward font-bold">{ch.challengeCode}</p>
                  <p className="text-sm text-text/50">vs {ch.opponent.username}</p>
                </div>
                <Button variant="reward" size="sm" onClick={() => navigate(`/friends/challenge/${ch.id}`)}>
                  Play Now
                </Button>
              </div>
            ))}
          </div>
        </GameCard>
      ) : null}

      {invites.length > 0 ? (
        <GameCard glow className="border-reward/30">
          <h2 className="font-display text-lg font-bold mb-4">⚔️ Challenge Invitations</h2>
          <div className="space-y-3">
            {invites.map((inv) => (
              <motion.div
                key={inv.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="rounded-2xl bg-background/40 p-4"
              >
                <p className="font-semibold">You have been challenged by {inv.from.username}</p>
                <p className="text-sm text-reward font-mono">{inv.challengeCode}</p>
                <div className="flex gap-2 mt-3">
                  <Button variant="reward" size="sm" disabled={busy === inv.id} onClick={() => handleAcceptInvite(inv.id)}>
                    Accept
                  </Button>
                  <Button variant="ghost" size="sm" disabled={busy === inv.id} onClick={() => handleDeclineInvite(inv.id)}>
                    Decline
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        </GameCard>
      ) : null}

      <GameCard>
        <h2 className="font-display text-lg font-bold mb-4">Your Friends ({friends.length})</h2>
        {loading ? (
          <p className="text-text/50 text-center py-8">Loading...</p>
        ) : friends.length === 0 ? (
          <div className="text-center py-8">
            <p className="text-text/50 mb-4">No friends yet. Start building your squad!</p>
            <Link to="/friends/search">
              <Button variant="reward">Search Users</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {friends.map((f) => (
              <FriendCard
                key={f.id}
                friend={f}
                busy={busy === f.id}
                onChallenge={handleChallenge}
                onRemove={handleRemove}
              />
            ))}
          </div>
        )}
      </GameCard>

      <GameCard>
        <ActivityFeed activities={activity} collapsible />
      </GameCard>
    </div>
  );
}
