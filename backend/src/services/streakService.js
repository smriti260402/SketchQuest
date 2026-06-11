const prisma = require('../utils/prisma');
const { calculatePlayerLevel } = require('../utils/playerLevel');
const { STREAK_MILESTONES, MILESTONE_THRESHOLDS } = require('../constants/dailyChallenge');
const { toDateOnly, daysBetween, yesterday, formatDateKey } = require('../utils/dates');

function getNextMilestone(currentStreak) {
  const next = MILESTONE_THRESHOLDS.find((m) => m > currentStreak) ?? null;
  if (!next) return null;
  return {
    milestone: next,
    ...STREAK_MILESTONES[next],
    daysRemaining: next - currentStreak,
  };
}

function getWeekProgress(currentStreak) {
  const completedInWeek =
    currentStreak === 0 ? 0 : ((currentStreak - 1) % 7) + 1;
  return Array.from({ length: 7 }, (_, i) => ({
    day: i + 1,
    completed: i < completedInWeek,
  }));
}

async function updateStreakOnCompletion(userId, completionDate = new Date()) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const today = toDateOnly(completionDate);
  const last = user.lastDailyCompletionDate ? toDateOnly(user.lastDailyCompletionDate) : null;

  if (last && formatDateKey(last) === formatDateKey(today)) {
    return {
      currentStreak: user.currentStreak,
      longestStreak: user.highestStreak,
      unchanged: true,
    };
  }

  let newStreak = 1;
  if (last) {
    const gap = daysBetween(last, today);
    if (gap === 1) {
      newStreak = user.currentStreak + 1;
    } else if (gap === 0) {
      newStreak = user.currentStreak;
    } else {
      newStreak = 1;
    }
  }

  const longestStreak = Math.max(user.highestStreak, newStreak);

  await prisma.user.update({
    where: { id: userId },
    data: {
      currentStreak: newStreak,
      highestStreak: longestStreak,
      lastDailyCompletionDate: today,
    },
  });

  const oldStreak = user.currentStreak;
  const newMilestones = MILESTONE_THRESHOLDS.filter((m) => newStreak >= m && oldStreak < m);

  const achievementService = require('./achievementService');
  const newlyUnlockedAchievements = await achievementService.evaluateAchievements(userId);

  return {
    currentStreak: newStreak,
    longestStreak,
    newMilestones: newMilestones.map((m) => ({
      milestone: m,
      ...STREAK_MILESTONES[m],
    })),
    newlyUnlockedAchievements,
  };
}

async function getStreakInfo(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const today = toDateOnly();
  const last = user.lastDailyCompletionDate ? toDateOnly(user.lastDailyCompletionDate) : null;

  let displayStreak = user.currentStreak;
  if (last) {
    const gap = daysBetween(last, today);
    if (gap > 1) displayStreak = 0;
  } else if (user.currentStreak > 0) {
    displayStreak = 0;
  }

  const nextReward = getNextMilestone(displayStreak);
  const weekProgress = getWeekProgress(displayStreak);

  const claimed = await prisma.streakRewardClaim.findMany({ where: { userId } });
  const claimedSet = new Set(claimed.map((c) => c.milestone));

  const availableMilestones = MILESTONE_THRESHOLDS.filter(
    (m) => displayStreak >= m && !claimedSet.has(m)
  ).map((m) => ({ milestone: m, ...STREAK_MILESTONES[m] }));

  const completedToday = last && formatDateKey(last) === formatDateKey(today);

  return {
    currentStreak: displayStreak,
    longestStreak: user.highestStreak,
    lastDailyCompletionDate: user.lastDailyCompletionDate,
    completedToday,
    nextReward,
    weekProgress,
    availableMilestones,
    streakAtRisk: displayStreak > 0 && !completedToday,
  };
}

async function getCalendar(userId, days = 30) {
  const today = toDateOnly();
  const entries = [];

  const challenges = await prisma.dailyChallenge.findMany({
    where: {
      date: {
        gte: new Date(today.getTime() - (days - 1) * 86400000),
        lte: today,
      },
    },
    orderBy: { date: 'asc' },
    include: {
      userAttempts: { where: { userId } },
    },
  });

  const challengeByDate = new Map(
    challenges.map((c) => [formatDateKey(c.date), c])
  );

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today);
    d.setUTCDate(d.getUTCDate() - i);
    const key = formatDateKey(d);
    const challenge = challengeByDate.get(key);
    const attempt = challenge?.userAttempts?.[0];
    const isToday = key === formatDateKey(today);
    const isFuture = d > today;

    let status = 'missed';
    if (isFuture) status = 'future';
    else if (!challenge) status = 'none';
    else if (attempt?.completed) status = 'completed';
    else if (isToday) status = 'today';

    entries.push({
      date: key,
      status,
      completed: attempt?.completed ?? false,
      rewardClaimed: attempt?.rewardClaimed ?? false,
      score: attempt?.score ?? null,
    });
  }

  return entries;
}

async function claimStreakReward(userId, milestone) {
  const reward = STREAK_MILESTONES[milestone];
  if (!reward) {
    const err = new Error('Invalid milestone');
    err.status = 400;
    throw err;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user.currentStreak < milestone) {
    const err = new Error('Milestone not yet reached');
    err.status = 400;
    throw err;
  }

  const existing = await prisma.streakRewardClaim.findUnique({
    where: { userId_milestone: { userId, milestone } },
  });
  if (existing) {
    const err = new Error('Milestone reward already claimed');
    err.status = 400;
    throw err;
  }

  const newXp = user.xp + 0;
  const newCoins = user.coins + (reward.coins ?? 0);
  const newDiamonds = user.diamonds + (reward.diamonds ?? 0);
  const levelInfo = calculatePlayerLevel(newXp);

  await prisma.$transaction(async (tx) => {
    await tx.streakRewardClaim.create({ data: { userId, milestone } });
    if (reward.coins) {
      await tx.rewardTransaction.create({
        data: {
          userId,
          rewardType: 'COINS',
          amount: reward.coins,
          source: 'STREAK_MILESTONE',
          referenceId: String(milestone),
          description: `${reward.badge} — ${milestone}-day streak`,
        },
      });
    }
    if (reward.diamonds) {
      await tx.rewardTransaction.create({
        data: {
          userId,
          rewardType: 'DIAMONDS',
          amount: reward.diamonds,
          source: 'STREAK_MILESTONE',
          referenceId: String(milestone),
          description: `${reward.badge} — ${milestone}-day streak`,
        },
      });
    }
    await tx.user.update({
      where: { id: userId },
      data: {
        coins: newCoins,
        diamonds: newDiamonds,
        playerLevel: levelInfo.level,
        level: levelInfo.level,
      },
    });
  });

  return {
    milestone,
    badge: reward.badge,
    rewards: { coins: reward.coins ?? 0, diamonds: reward.diamonds ?? 0 },
    wallet: {
      xp: user.xp,
      coins: newCoins,
      diamonds: newDiamonds,
      playerLevel: levelInfo.level,
      ...levelInfo,
    },
  };
}

async function getStreakRewards(userId) {
  const info = await getStreakInfo(userId);
  const claimed = await prisma.streakRewardClaim.findMany({
    where: { userId },
    orderBy: { milestone: 'asc' },
  });
  return {
    ...info,
    claimedMilestones: claimed.map((c) => ({
      milestone: c.milestone,
      ...STREAK_MILESTONES[c.milestone],
      claimedAt: c.claimedAt,
    })),
  };
}

module.exports = {
  updateStreakOnCompletion,
  getStreakInfo,
  getCalendar,
  claimStreakReward,
  getStreakRewards,
  getNextMilestone,
};
