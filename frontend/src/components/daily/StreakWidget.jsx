import { useState } from 'react';
import { motion } from 'framer-motion';
import Button from '../Button';
import ProgressBar from '../ProgressBar';
import * as streakService from '../../services/streakService';

export default function StreakWidget({ streakData, calendar, onMilestone, onRefresh }) {
  const [claiming, setClaiming] = useState(null);

  if (!streakData) return null;

  const { currentStreak, longestStreak, nextReward, weekProgress, availableMilestones, streakAtRisk } =
    streakData;

  const handleClaim = async (milestone) => {
    setClaiming(milestone);
    try {
      const result = await streakService.claimStreakReward(milestone);
      onMilestone?.(result);
      onRefresh?.();
    } finally {
      setClaiming(null);
    }
  };

  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
      <div className="rounded-3xl border border-orange-500/30 bg-gradient-to-br from-orange-500/15 via-card to-reward/10 p-6 card-glow">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
          <h2 className="font-display text-xl font-bold flex items-center gap-2">
            🔥 Streak
          </h2>
          {streakAtRisk ? (
            <span className="text-xs font-bold text-orange-400 animate-pulse">
              Keep your streak alive!
            </span>
          ) : null}
        </div>

        <div className="grid grid-cols-2 gap-4 mb-5">
          <div className="rounded-2xl bg-background/40 p-4 text-center">
            <p className="text-xs text-text/50 uppercase">Current</p>
            <motion.p
              key={currentStreak}
              initial={{ scale: 1.3 }}
              animate={{ scale: 1 }}
              className="font-display text-4xl font-bold text-gradient"
            >
              {currentStreak}
            </motion.p>
          </div>
          <div className="rounded-2xl bg-background/40 p-4 text-center">
            <p className="text-xs text-text/50 uppercase">Longest</p>
            <p className="font-display text-4xl font-bold">{longestStreak}</p>
          </div>
        </div>

        {nextReward ? (
          <div className="mb-5">
            <div className="flex justify-between text-sm mb-2">
              <span>Next: {nextReward.badge}</span>
              <span className="font-bold text-reward">{nextReward.daysRemaining} days left</span>
            </div>
            <ProgressBar
              percent={Math.round(((7 - nextReward.daysRemaining) / 7) * 100)}
              label={`${nextReward.milestone}-Day Reward`}
            />
          </div>
        ) : null}

        <div className="flex justify-between gap-1 mb-5">
          {weekProgress?.map((d) => (
            <motion.div
              key={d.day}
              initial={{ scale: 0.8 }}
              animate={{ scale: 1 }}
              className={`flex-1 text-center rounded-xl py-2 text-xs font-bold ${
                d.completed
                  ? 'bg-success/20 text-success border border-success/30'
                  : 'bg-background/30 text-text/30 border border-white/5'
              }`}
            >
              {d.completed ? '✓' : d.day}
            </motion.div>
          ))}
        </div>

        {availableMilestones?.length > 0 ? (
          <div className="space-y-2 mb-5">
            {availableMilestones.map((m) => (
              <Button
                key={m.milestone}
                variant="reward"
                size="sm"
                className="w-full"
                loading={claiming === m.milestone}
                onClick={() => handleClaim(m.milestone)}
              >
                Claim {m.milestone}-Day Reward ({m.badge})
              </Button>
            ))}
          </div>
        ) : null}

        {calendar?.length ? (
          <div>
            <p className="text-xs text-text/50 uppercase mb-2">Last 30 Days</p>
            <div className="flex gap-1 overflow-x-auto pb-2 snap-x snap-mandatory scrollbar-thin">
              {calendar.map((day) => (
                <motion.div
                  key={day.date}
                  whileHover={{ scale: 1.1 }}
                  title={day.date}
                  className={`shrink-0 w-6 h-6 rounded-md text-[10px] flex items-center justify-center font-bold snap-start ${
                    day.status === 'completed'
                      ? 'bg-success/30 text-success'
                      : day.status === 'today'
                        ? 'bg-primary/30 text-primary ring-1 ring-primary'
                        : day.status === 'missed'
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-background/40 text-text/20'
                  }`}
                >
                  {day.status === 'completed' ? '✓' : day.status === 'missed' ? '✕' : ''}
                </motion.div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </motion.div>
  );
}
