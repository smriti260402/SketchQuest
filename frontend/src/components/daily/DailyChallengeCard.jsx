import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../Button';

export default function DailyChallengeCard({ today, onRefresh }) {
  const navigate = useNavigate();
  if (!today) return null;

  const { challenge, completedToday, canClaim, attempt } = today;
  const rewards = challenge.rewards;

  return (
    <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rounded-3xl border-2 border-reward/40 bg-gradient-to-br from-reward/25 via-card to-primary/20 p-6 card-glow relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-40 bg-reward/20 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex flex-wrap items-start justify-between gap-3 mb-4">
            <div>
              <p className="text-xs uppercase tracking-widest text-reward font-bold">Daily Challenge</p>
              <h2 className="font-display text-2xl font-bold">Today&apos;s Challenge</h2>
            </div>
            <span className="rounded-full bg-primary/20 text-primary text-xs font-bold px-3 py-1 capitalize">
              {challenge.difficulty}
            </span>
          </div>

          <p className="text-text/70 italic mb-4">&ldquo;{challenge.clue}&rdquo;</p>

          <div className="grid grid-cols-3 gap-2 mb-5 text-center text-sm">
            <div className="rounded-xl bg-background/40 p-2">
              <p className="text-text/50 text-xs">Coins</p>
              <p className="font-bold text-reward">+{rewards.coins}</p>
            </div>
            <div className="rounded-xl bg-background/40 p-2">
              <p className="text-text/50 text-xs">Diamonds</p>
              <p className="font-bold text-secondary">+{rewards.diamonds}</p>
            </div>
            <div className="rounded-xl bg-background/40 p-2">
              <p className="text-text/50 text-xs">XP</p>
              <p className="font-bold text-primary">+{rewards.xp}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            {completedToday ? (
              <Button variant="outline" size="lg" disabled className="flex-1 min-w-[140px]">
                ✅ Completed Today
              </Button>
            ) : canClaim ? (
              <Button variant="reward" size="lg" className="flex-1" onClick={() => navigate('/daily-challenge')}>
                Claim Reward →
              </Button>
            ) : (
              <Button variant="reward" size="lg" className="flex-1" onClick={() => navigate('/daily-challenge')}>
                {attempt?.completed ? 'Continue Challenge' : 'Start Challenge →'}
              </Button>
            )}
            <Link to="/daily-challenge/history">
              <Button variant="ghost" size="lg">
                History
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
}
