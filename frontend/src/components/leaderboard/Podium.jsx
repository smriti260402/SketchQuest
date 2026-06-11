import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

const medals = ['🥇', '🥈', '🥉'];
const heights = ['h-36', 'h-44', 'h-32'];
const order = [1, 0, 2];

function formatScore(score, category) {
  if (category === 'ACCURACY') return `${score}%`;
  if (category === 'LEVEL') return `Level ${score}`;
  return score?.toLocaleString?.() ?? score;
}

export default function Podium({ podium, category }) {
  if (!podium?.length) return null;

  const arranged = order.map((i) => podium[i]).filter(Boolean);

  return (
    <div className="flex items-end justify-center gap-3 sm:gap-6 mb-8 px-2">
      {arranged.map((player, i) => {
        const rank = player.rank;
        const medalIdx = rank - 1;
        return (
          <motion.div
            key={player.userId}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.15 }}
            className={`flex flex-col items-center ${rank === 1 ? 'order-2' : rank === 2 ? 'order-1' : 'order-3'}`}
          >
            <Link to={`/leaderboards/player/${player.userId}`} className="group text-center">
              <div className="relative mb-2">
                <img
                  src={player.avatar}
                  alt=""
                  className={`rounded-2xl border-4 shadow-xl transition-transform group-hover:scale-105 ${
                    rank === 1
                      ? 'h-20 w-20 sm:h-24 sm:w-24 border-reward'
                      : 'h-16 w-16 sm:h-20 sm:w-20 border-primary/50'
                  }`}
                />
                <span className="absolute -top-2 -right-2 text-2xl">{medals[medalIdx]}</span>
              </div>
              <p className="font-bold text-sm sm:text-base truncate max-w-[100px]">{player.username}</p>
              <p className="text-reward font-display font-bold text-lg">
                {formatScore(player.score, category)}
              </p>
            </Link>
            <div
              className={`mt-3 w-24 sm:w-28 rounded-t-2xl bg-gradient-to-t from-primary/40 to-primary/10 border border-primary/20 ${heights[medalIdx]}`}
            />
          </motion.div>
        );
      })}
    </div>
  );
}
