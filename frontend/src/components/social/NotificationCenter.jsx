import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import * as friendApi from '../../services/friendService';

export default function NotificationCenter() {
  const [open, setOpen] = useState(false);
  const [data, setData] = useState(null);

  const refresh = () => {
    friendApi.fetchNotifications().then(setData).catch(() => {});
  };

  useEffect(() => {
    refresh();
    const interval = setInterval(refresh, 60000);
    return () => clearInterval(interval);
  }, []);

  const count =
    (data?.friendRequests?.length ?? 0) + (data?.challengeInvites?.length ?? 0);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen(!open)}
        className="relative p-2 rounded-xl hover:bg-white/5 transition"
        aria-label="Notifications"
      >
        <span className="text-xl">🔔</span>
        {count > 0 ? (
          <span className="absolute -top-0.5 -right-0.5 h-5 w-5 rounded-full bg-reward text-xs font-bold flex items-center justify-center">
            {count}
          </span>
        ) : null}
      </button>

      <AnimatePresence>
        {open ? (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            className="absolute right-0 top-full mt-2 w-80 max-h-96 overflow-y-auto rounded-2xl bg-card border border-white/10 shadow-xl z-50 p-4"
          >
            <p className="font-bold mb-3">Notifications</p>

            {!data?.friendRequests?.length && !data?.challengeInvites?.length ? (
              <p className="text-sm text-text/50">No new notifications</p>
            ) : null}

            {data?.friendRequests?.map((r) => (
              <div key={r.id} className="rounded-xl bg-background/40 p-3 mb-2 text-sm">
                <p className="font-semibold">Friend Request</p>
                <p className="text-text/60">From {r.sender.username}</p>
                <Link
                  to="/friends/requests"
                  onClick={() => setOpen(false)}
                  className="text-primary text-xs font-semibold hover:underline"
                >
                  View Requests →
                </Link>
              </div>
            ))}

            {data?.challengeInvites?.map((c) => (
              <div key={c.id} className="rounded-xl bg-background/40 p-3 mb-2 text-sm">
                <p className="font-semibold">Challenge Invitation</p>
                <p className="text-text/60">From {c.from.username}</p>
                <p className="text-xs text-reward">{c.challengeCode}</p>
                <Link
                  to="/friends"
                  onClick={() => setOpen(false)}
                  className="text-primary text-xs font-semibold hover:underline"
                >
                  View Challenges →
                </Link>
              </div>
            ))}
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
