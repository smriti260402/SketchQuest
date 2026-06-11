import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import GameCard from '../components/GameCard';
import Button from '../components/Button';
import * as friendApi from '../services/friendService';

export default function FriendRequestsPage() {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(null);
  const [message, setMessage] = useState(null);

  const refresh = useCallback(() => {
    friendApi.fetchRequests().then(setRequests).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleAccept = async (requestId) => {
    setBusy(requestId);
    try {
      const result = await friendApi.acceptRequest(requestId);
      setMessage(result.message || 'Friend added successfully');
      refresh();
    } catch (err) {
      setMessage(err.response?.data?.error || 'Failed to accept');
    } finally {
      setBusy(null);
    }
  };

  const handleReject = async (requestId) => {
    setBusy(requestId);
    try {
      const result = await friendApi.rejectRequest(requestId);
      setMessage(result.message || 'Friend request rejected');
      refresh();
    } finally {
      setBusy(null);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up max-w-2xl mx-auto">
      <div className="flex items-center gap-4">
        <Link to="/friends" className="text-text/50 hover:text-text text-sm font-semibold">← Friends</Link>
        <h1 className="font-display text-3xl font-bold text-gradient">Friend Requests</h1>
      </div>

      {message ? (
        <motion.p initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center text-sm text-primary font-semibold">
          {message}
        </motion.p>
      ) : null}

      <GameCard>
        {loading ? (
          <p className="text-center text-text/50 py-8">Loading...</p>
        ) : requests.length === 0 ? (
          <p className="text-center text-text/50 py-8">No pending friend requests</p>
        ) : (
          <div className="space-y-3">
            {requests.map((req) => (
              <motion.div
                key={req.id}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                className="flex flex-col sm:flex-row items-center gap-4 rounded-2xl bg-background/40 p-4"
              >
                <img src={req.sender.avatar} alt="" className="h-14 w-14 rounded-2xl border-2 border-primary/30" />
                <div className="flex-1 text-center sm:text-left">
                  <p className="font-bold">{req.sender.username}</p>
                  <p className="text-sm text-text/50">Level {req.sender.playerLevel}</p>
                </div>
                <div className="flex gap-2">
                  <Button variant="reward" size="sm" disabled={busy === req.id} onClick={() => handleAccept(req.id)}>
                    Accept
                  </Button>
                  <Button variant="ghost" size="sm" disabled={busy === req.id} onClick={() => handleReject(req.id)}>
                    Reject
                  </Button>
                </div>
              </motion.div>
            ))}
          </div>
        )}
      </GameCard>
    </div>
  );
}
