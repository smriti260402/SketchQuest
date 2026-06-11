const prisma = require('../utils/prisma');
const { calculatePlayerLevel } = require('../utils/playerLevel');
const { ACHIEVEMENTS, CATEGORY_LABELS } = require('../constants/achievements');

async function ensureAchievementsSeeded() {
  const count = await prisma.achievement.count();
  if (count >= ACHIEVEMENTS.length) return;

  for (const a of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { slug: a.slug },
      create: a,
      update: {
        name: a.name,
        description: a.description,
        category: a.category,
        rewardCoins: a.rewardCoins,
        rewardDiamonds: a.rewardDiamonds,
        badgeIcon: a.badgeIcon,
        requirementType: a.requirementType,
        requirementValue: a.requirementValue,
        isRare: a.isRare,
      },
    });
  }
}

async function getUserMetrics(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const levelsCompleted = await prisma.levelCompletion.count({
    where: { userId, result: 'PASSED' },
  });
  const highAccuracyCount = await prisma.levelCompletion.count({
    where: { userId, result: 'PASSED', confidence: { gte: 90 } },
  });

  return {
    levelsCompleted,
    highAccuracyCount,
    streakDays: user?.highestStreak ?? 0,
    totalWins: levelsCompleted,
  };
}

function getMetricValue(metrics, requirementType) {
  switch (requirementType) {
    case 'LEVELS_COMPLETED':
      return metrics.levelsCompleted;
    case 'HIGH_ACCURACY':
      return metrics.highAccuracyCount;
    case 'STREAK_DAYS':
      return metrics.streakDays;
    case 'TOTAL_WINS':
      return metrics.totalWins;
    default:
      return 0;
  }
}

function formatAchievement(achievement, userRecord = null) {
  const progress = userRecord?.progress ?? 0;
  const completed = userRecord?.completed ?? false;
  const rewardClaimed = userRecord?.rewardClaimed ?? false;

  let status = 'locked';
  if (rewardClaimed) status = 'claimed';
  else if (completed) status = 'completed';

  return {
    id: achievement.id,
    slug: achievement.slug,
    name: achievement.name,
    description: achievement.description,
    category: achievement.category,
    categoryLabel: CATEGORY_LABELS[achievement.category],
    badgeIcon: achievement.badgeIcon,
    rewardCoins: achievement.rewardCoins,
    rewardDiamonds: achievement.rewardDiamonds,
    requirementType: achievement.requirementType,
    requirementValue: achievement.requirementValue,
    isRare: achievement.isRare,
    progress,
    progressPercent: Math.min(100, Math.round((progress / achievement.requirementValue) * 100)),
    completed,
    rewardClaimed,
    status,
    completedAt: userRecord?.completedAt ?? null,
    claimedAt: userRecord?.claimedAt ?? null,
  };
}

async function evaluateAchievements(userId) {
  await ensureAchievementsSeeded();

  const metrics = await getUserMetrics(userId);
  const achievements = await prisma.achievement.findMany({ orderBy: { requirementValue: 'asc' } });
  const existing = await prisma.userAchievement.findMany({ where: { userId } });
  const existingMap = new Map(existing.map((e) => [e.achievementId, e]));

  const newlyUnlocked = [];

  for (const achievement of achievements) {
    const progress = getMetricValue(metrics, achievement.requirementType);
    const prev = existingMap.get(achievement.id);
    const wasCompleted = prev?.completed ?? false;
    const isNowComplete = progress >= achievement.requirementValue;

    const record = await prisma.userAchievement.upsert({
      where: {
        userId_achievementId: { userId, achievementId: achievement.id },
      },
      create: {
        userId,
        achievementId: achievement.id,
        progress,
        completed: isNowComplete,
        completedAt: isNowComplete ? new Date() : null,
      },
      update: {
        progress,
        ...(!wasCompleted && isNowComplete
          ? { completed: true, completedAt: new Date() }
          : {}),
      },
      include: { achievement: true },
    });

    if (!wasCompleted && isNowComplete) {
      newlyUnlocked.push(formatAchievement(achievement, record));
      const { logEvent } = require('./eventService');
      logEvent('ACHIEVEMENT_UNLOCKED', userId, {
        achievement: achievement.slug,
        name: achievement.name,
      }).catch(() => {});
      const activityService = require('./activityService');
      const user = await prisma.user.findUnique({ where: { id: userId } });
      await activityService.logActivity(
        userId,
        'ACHIEVEMENT',
        `${user?.username || 'Player'} unlocked ${achievement.name}`
      );
    }
  }

  return newlyUnlocked;
}

async function getAllAchievements() {
  await ensureAchievementsSeeded();
  return prisma.achievement.findMany({ orderBy: [{ category: 'asc' }, { requirementValue: 'asc' }] });
}

async function getUserAchievements(userId) {
  await evaluateAchievements(userId);

  const achievements = await prisma.achievement.findMany({
    orderBy: [{ category: 'asc' }, { requirementValue: 'asc' }],
  });
  const userRecords = await prisma.userAchievement.findMany({ where: { userId } });
  const recordMap = new Map(userRecords.map((r) => [r.achievementId, r]));

  const grouped = { GAMEPLAY: [], ACCURACY: [], DEDUCTION: [], STREAK: [] };
  for (const a of achievements) {
    const formatted = formatAchievement(a, recordMap.get(a.id));
    grouped[a.category].push(formatted);
  }

  return grouped;
}

async function getProgress(userId) {
  await evaluateAchievements(userId);

  const total = await prisma.achievement.count();
  const unlocked = await prisma.userAchievement.count({ where: { userId, completed: true } });
  const claimed = await prisma.userAchievement.count({ where: { userId, rewardClaimed: true } });

  const claimedRecords = await prisma.userAchievement.findMany({
    where: { userId, rewardClaimed: true },
    include: { achievement: true },
  });

  const totalRewardsEarned = claimedRecords.reduce(
    (acc, r) => ({
      coins: acc.coins + r.achievement.rewardCoins,
      diamonds: acc.diamonds + r.achievement.rewardDiamonds,
    }),
    { coins: 0, diamonds: 0 }
  );

  const rareUnlocked = await prisma.userAchievement.count({
    where: { userId, completed: true, achievement: { isRare: true } },
  });

  return {
    total,
    unlocked,
    claimed,
    pendingClaim: unlocked - claimed,
    completionRate: total > 0 ? Math.round((unlocked / total) * 100) : 0,
    rareAchievements: rareUnlocked,
    totalRewardsEarned,
  };
}

async function getWidget(userId) {
  await evaluateAchievements(userId);

  const recent = await prisma.userAchievement.findFirst({
    where: { userId, completed: true },
    orderBy: { completedAt: 'desc' },
    include: { achievement: true },
  });

  const next = await prisma.userAchievement.findFirst({
    where: { userId, completed: false },
    orderBy: { progress: 'desc' },
    include: { achievement: true },
  });

  const pending = await prisma.userAchievement.count({
    where: { userId, completed: true, rewardClaimed: false },
  });

  return {
    recent: recent ? formatAchievement(recent.achievement, recent) : null,
    next: next ? formatAchievement(next.achievement, next) : null,
    pendingClaim: pending,
  };
}

async function claimReward(userId, achievementId) {
  const record = await prisma.userAchievement.findUnique({
    where: { userId_achievementId: { userId, achievementId } },
    include: { achievement: true },
  });

  if (!record?.completed) {
    const err = new Error('Achievement not yet completed');
    err.status = 400;
    throw err;
  }
  if (record.rewardClaimed) {
    const err = new Error('Reward already claimed');
    err.status = 400;
    throw err;
  }

  const { achievement } = record;
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const newCoins = user.coins + achievement.rewardCoins;
  const newDiamonds = user.diamonds + achievement.rewardDiamonds;
  const levelInfo = calculatePlayerLevel(user.xp);

  await prisma.$transaction(async (tx) => {
    await tx.userAchievement.update({
      where: { id: record.id },
      data: { rewardClaimed: true, claimedAt: new Date() },
    });
    if (achievement.rewardCoins > 0) {
      await tx.rewardTransaction.create({
        data: {
          userId,
          rewardType: 'COINS',
          amount: achievement.rewardCoins,
          source: 'ACHIEVEMENT',
          referenceId: achievement.id,
          description: `Achievement: ${achievement.name}`,
        },
      });
    }
    if (achievement.rewardDiamonds > 0) {
      await tx.rewardTransaction.create({
        data: {
          userId,
          rewardType: 'DIAMONDS',
          amount: achievement.rewardDiamonds,
          source: 'ACHIEVEMENT',
          referenceId: achievement.id,
          description: `Achievement: ${achievement.name}`,
        },
      });
    }
    await tx.user.update({
      where: { id: userId },
      data: { coins: newCoins, diamonds: newDiamonds },
    });
  });

  return {
    achievement: formatAchievement(achievement, {
      ...record,
      rewardClaimed: true,
      claimedAt: new Date(),
    }),
    wallet: {
      xp: user.xp,
      coins: newCoins,
      diamonds: newDiamonds,
      playerLevel: levelInfo.level,
      ...levelInfo,
    },
  };
}

module.exports = {
  ensureAchievementsSeeded,
  evaluateAchievements,
  getAllAchievements,
  getUserAchievements,
  getProgress,
  getWidget,
  claimReward,
  getUserMetrics,
  formatAchievement,
};
