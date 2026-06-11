const prisma = require('../utils/prisma');
const {
  MIN_GAMES_FOR_ACCURACY,
  TOP_LIMIT,
  getBadgesForRank,
} = require('../constants/leaderboard');
const { startOfWeek, startOfMonth, toDateOnly } = require('../utils/periods');

async function getHighestLevelNumber(userId) {
  let max = 1;

  const topCompletion = await prisma.levelCompletion.findFirst({
    where: { userId, result: 'PASSED' },
    orderBy: { level: { levelNumber: 'desc' } },
    include: { level: { select: { levelNumber: true } } },
  });
  if (topCompletion?.level) max = Math.max(max, topCompletion.level.levelNumber);

  const progressList = await prisma.userProgress.findMany({
    where: { userId },
    select: { worldId: true, highestLevelUnlocked: true },
  });
  for (const p of progressList) {
    const level = await prisma.level.findFirst({
      where: { worldId: p.worldId, levelNumber: p.highestLevelUnlocked },
      select: { levelNumber: true },
    });
    if (level) max = Math.max(max, level.levelNumber);
  }

  return max;
}

async function getUserAccuracy(userId) {
  const completions = await prisma.levelCompletion.findMany({
    where: { userId, result: 'PASSED' },
    select: { confidence: true },
  });
  const sessions = await prisma.gameSession.count({
    where: { userId, result: { in: ['PASSED', 'FAILED'] }, completedAt: { not: null } },
  });
  const gamesPlayed = Math.max(completions.length, sessions);
  if (gamesPlayed < MIN_GAMES_FOR_ACCURACY) return { accuracy: 0, gamesPlayed, eligible: false };

  const avg =
    completions.length > 0
      ? completions.reduce((s, c) => s + c.confidence, 0) / completions.length
      : 0;
  return { accuracy: Math.round(avg * 10) / 10, gamesPlayed, eligible: true };
}

async function buildUserStats(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      avatar: true,
      playerLevel: true,
      xp: true,
      coins: true,
      currentStreak: true,
      highestStreak: true,
    },
  });
  if (!user) return null;

  const highestLevel = await getHighestLevelNumber(userId);
  const { accuracy, gamesPlayed, eligible } = await getUserAccuracy(userId);
  const challengesWon = await prisma.friendChallenge.count({
    where: { winnerId: userId, status: 'COMPLETED' },
  });

  return {
    ...user,
    level: user.playerLevel,
    highestLevel,
    accuracy,
    gamesPlayed,
    accuracyEligible: eligible,
    challengesWon,
  };
}

function formatEntry(user, rank, score, category, movement = null) {
  return {
    rank,
    userId: user.id,
    username: user.username,
    avatar: user.avatar,
    playerLevel: user.playerLevel ?? user.level,
    score,
    category,
    movement,
  };
}

async function getMovement(userId, category, currentRank) {
  const yesterday = new Date();
  yesterday.setUTCDate(yesterday.getUTCDate() - 1);
  const snap = await prisma.leaderboardSnapshot.findUnique({
    where: {
      userId_snapshotDate: { userId, snapshotDate: toDateOnly(yesterday) },
    },
  });
  if (!snap) return { direction: 'same', change: 0 };

  const oldRank =
    category === 'XP'
      ? snap.rankXP
      : category === 'LEVEL'
        ? snap.rankLevel
        : category === 'COINS'
          ? snap.rankCoins
          : snap.rankAccuracy;

  if (!oldRank) return { direction: 'same', change: 0 };
  const change = oldRank - currentRank;
  if (change > 0) return { direction: 'up', change };
  if (change < 0) return { direction: 'down', change: Math.abs(change) };
  return { direction: 'same', change: 0 };
}

async function rankUsersByCategory(category, userIds = null) {
  const where = userIds ? { id: { in: userIds } } : {};
  const users = await prisma.user.findMany({
    where,
    select: { id: true, username: true, avatar: true, playerLevel: true, xp: true, coins: true },
  });

  const enriched = [];
  for (const u of users) {
    const stats = await buildUserStats(u.id);
    if (!stats) continue;
    if (category === 'ACCURACY' && !stats.accuracyEligible) continue;

    let score;
    let sortKey;
    switch (category) {
      case 'XP':
        score = stats.xp;
        sortKey = stats.xp;
        break;
      case 'LEVEL':
        score = stats.highestLevel;
        sortKey = stats.highestLevel;
        break;
      case 'COINS':
        score = stats.coins;
        sortKey = stats.coins;
        break;
      case 'ACCURACY':
        score = stats.accuracy;
        sortKey = stats.accuracy;
        break;
      default:
        score = 0;
        sortKey = 0;
    }
    enriched.push({ user: stats, score, sortKey });
  }

  enriched.sort((a, b) => b.sortKey - a.sortKey);
  return enriched.map((e, i) => ({ ...e, rank: i + 1 }));
}

async function getGlobalLeaderboard(category, viewerId, limit = TOP_LIMIT) {
  const cache = require('./cacheService');
  const cacheKey = cache.leaderboardKey(`${category}:${limit}:${viewerId || 'anon'}`);
  const { value } = await cache.getOrSet(
    cacheKey,
    async () => buildGlobalLeaderboard(category, viewerId, limit),
    cache.TTL.LEADERBOARD
  );
  return value;
}

async function buildGlobalLeaderboard(category, viewerId, limit = TOP_LIMIT) {
  const ranked = await rankUsersByCategory(category);
  const top = ranked.slice(0, limit);

  const entries = await Promise.all(
    top.map(async ({ user, score, rank }) => {
      const movement = viewerId ? await getMovement(user.id, category, rank) : null;
      return formatEntry(user, rank, score, category, movement);
    })
  );

  let me = null;
  if (viewerId) {
    me = await getUserPosition(viewerId, category, ranked);
  }

  return { category, entries, podium: entries.slice(0, 3), me, totalPlayers: ranked.length };
}

async function getUserPosition(userId, category, preRanked = null) {
  const ranked = preRanked || (await rankUsersByCategory(category));
  const idx = ranked.findIndex((r) => r.user.id === userId);

  if (idx < 0) {
    const stats = await buildUserStats(userId);
    if (!stats) return null;
    if (category === 'ACCURACY' && !stats.accuracyEligible) {
      return {
        rank: null,
        score: stats.accuracy,
        gamesPlayed: stats.gamesPlayed,
        message: `Complete ${MIN_GAMES_FOR_ACCURACY - stats.gamesPlayed} more games to qualify`,
        above: null,
        xpToNext: null,
      };
    }
    return null;
  }

  const entry = ranked[idx];
  const movement = await getMovement(userId, category, entry.rank);
  const above = idx > 0 ? ranked[idx - 1] : null;

  let xpToNext = null;
  if (above) {
    xpToNext = above.sortKey - entry.sortKey;
    if (category === 'ACCURACY') xpToNext = Math.max(0.1, xpToNext);
    else xpToNext = Math.max(1, Math.ceil(xpToNext));
  }

  return {
    rank: entry.rank,
    score: entry.score,
    movement,
    above: above
      ? { rank: above.rank, username: above.user.username, score: above.score }
      : null,
    xpToNext,
    badges: getBadgesForRank(entry.rank),
  };
}

async function getFriendsLeaderboard(userId, category) {
  const friendships = await prisma.friendship.findMany({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
  });
  const friendIds = friendships.map((f) =>
    f.userOneId === userId ? f.userTwoId : f.userOneId
  );
  friendIds.push(userId);

  const ranked = await rankUsersByCategory(category, friendIds);
  const entries = ranked.map(({ user, score, rank }) =>
    formatEntry(user, rank, score, category)
  );

  const me = entries.find((e) => e.userId === userId);

  return { category, entries, me, totalPlayers: entries.length };
}

async function getWeeklyLeaderboard(viewerId) {
  const weekStart = startOfWeek();
  const users = await prisma.user.findMany({
    select: { id: true, username: true, avatar: true, playerLevel: true },
  });

  const results = [];
  for (const u of users) {
    const xpEarned = await prisma.rewardTransaction.aggregate({
      where: {
        userId: u.id,
        rewardType: 'XP',
        createdAt: { gte: weekStart },
      },
      _sum: { amount: true },
    });
    const coinsEarned = await prisma.rewardTransaction.aggregate({
      where: {
        userId: u.id,
        rewardType: 'COINS',
        createdAt: { gte: weekStart },
      },
      _sum: { amount: true },
    });
    const levelsCompleted = await prisma.levelCompletion.count({
      where: { userId: u.id, result: 'PASSED', completedAt: { gte: weekStart } },
    });

    const weeklyScore =
      (xpEarned._sum.amount ?? 0) + (coinsEarned._sum.amount ?? 0) * 0.1 + levelsCompleted * 50;

    results.push({
      user: u,
      xpEarned: xpEarned._sum.amount ?? 0,
      coinsEarned: coinsEarned._sum.amount ?? 0,
      levelsCompleted,
      weeklyScore,
    });
  }

  results.sort((a, b) => b.weeklyScore - a.weeklyScore);
  const entries = results.slice(0, TOP_LIMIT).map((r, i) => ({
    rank: i + 1,
    userId: r.user.id,
    username: r.user.username,
    avatar: r.user.avatar,
    playerLevel: r.user.playerLevel,
    xpEarned: r.xpEarned,
    coinsEarned: r.coinsEarned,
    levelsCompleted: r.levelsCompleted,
    score: Math.round(r.weeklyScore),
  }));

  const meIdx = results.findIndex((r) => r.user.id === viewerId);
  const me =
    meIdx >= 0
      ? {
          rank: meIdx + 1,
          userId: viewerId,
          xpEarned: results[meIdx].xpEarned,
          coinsEarned: results[meIdx].coinsEarned,
          levelsCompleted: results[meIdx].levelsCompleted,
          score: Math.round(results[meIdx].weeklyScore),
        }
      : null;

  return {
    period: 'weekly',
    weekStart,
    resetsOn: 'Every Monday',
    entries,
    me,
  };
}

async function getMonthlyLeaderboard(viewerId) {
  const monthStart = startOfMonth();
  const users = await prisma.user.findMany({
    select: { id: true, username: true, avatar: true, playerLevel: true },
  });

  const results = [];
  for (const u of users) {
    const xpEarned = await prisma.rewardTransaction.aggregate({
      where: { userId: u.id, rewardType: 'XP', createdAt: { gte: monthStart } },
      _sum: { amount: true },
    });
    const coinsEarned = await prisma.rewardTransaction.aggregate({
      where: { userId: u.id, rewardType: 'COINS', createdAt: { gte: monthStart } },
      _sum: { amount: true },
    });
    const levelsCompleted = await prisma.levelCompletion.count({
      where: { userId: u.id, result: 'PASSED', completedAt: { gte: monthStart } },
    });

    const monthlyScore =
      (xpEarned._sum.amount ?? 0) + (coinsEarned._sum.amount ?? 0) * 0.1 + levelsCompleted * 50;

    results.push({
      user: u,
      xpEarned: xpEarned._sum.amount ?? 0,
      coinsEarned: coinsEarned._sum.amount ?? 0,
      levelsCompleted,
      monthlyScore,
    });
  }

  results.sort((a, b) => b.monthlyScore - a.monthlyScore);
  const entries = results.slice(0, TOP_LIMIT).map((r, i) => ({
    rank: i + 1,
    userId: r.user.id,
    username: r.user.username,
    avatar: r.user.avatar,
    playerLevel: r.user.playerLevel,
    xpEarned: r.xpEarned,
    coinsEarned: r.coinsEarned,
    levelsCompleted: r.levelsCompleted,
    score: Math.round(r.monthlyScore),
  }));

  const meIdx = results.findIndex((r) => r.user.id === viewerId);
  const me = meIdx >= 0 ? { rank: meIdx + 1, score: Math.round(results[meIdx].monthlyScore) } : null;

  return {
    period: 'monthly',
    monthStart,
    resetsOn: '1st of each month',
    entries,
    me,
  };
}

async function updateUserRanks(userId) {
  const stats = await buildUserStats(userId);
  if (!stats) return;

  const categories = ['XP', 'LEVEL', 'COINS', 'ACCURACY'];
  const ranks = {};
  for (const cat of categories) {
    if (cat === 'ACCURACY' && !stats.accuracyEligible) {
      ranks[cat] = null;
      continue;
    }
    const pos = await getUserPosition(userId, cat);
    ranks[cat] = pos?.rank ?? null;
  }

  const today = toDateOnly(new Date());
  const existing = await prisma.leaderboardSnapshot.findUnique({
    where: { userId_snapshotDate: { userId, snapshotDate: today } },
  });

  const prevRanks = existing
    ? {
        XP: existing.rankXP,
        LEVEL: existing.rankLevel,
        COINS: existing.rankCoins,
        ACCURACY: existing.rankAccuracy,
      }
    : {};

  for (const cat of categories) {
    const newRank = ranks[cat];
    const oldRank = prevRanks[cat];
    if (newRank && oldRank && newRank !== oldRank) {
      await prisma.rankHistory.create({
        data: {
          userId,
          category: cat,
          oldRank,
          newRank,
          changeAmount: oldRank - newRank,
        },
      });
    }
  }

  await prisma.leaderboardSnapshot.upsert({
    where: { userId_snapshotDate: { userId, snapshotDate: today } },
    create: {
      userId,
      xp: stats.xp,
      level: stats.highestLevel,
      coins: stats.coins,
      accuracy: stats.accuracy,
      rankXP: ranks.XP,
      rankLevel: ranks.LEVEL,
      rankCoins: ranks.COINS,
      rankAccuracy: ranks.ACCURACY,
      snapshotDate: today,
    },
    update: {
      xp: stats.xp,
      level: stats.highestLevel,
      coins: stats.coins,
      accuracy: stats.accuracy,
      rankXP: ranks.XP,
      rankLevel: ranks.LEVEL,
      rankCoins: ranks.COINS,
      rankAccuracy: ranks.ACCURACY,
    },
  });

  await updateHallOfFame(userId, stats);
  return ranks;
}

async function updateHallOfFame(userId, stats) {
  const records = [
    { type: 'HIGHEST_XP', value: stats.xp },
    { type: 'HIGHEST_ACCURACY', value: stats.accuracyEligible ? stats.accuracy : 0 },
    { type: 'LONGEST_STREAK', value: stats.highestStreak },
    { type: 'MOST_CHALLENGES_WON', value: stats.challengesWon },
  ];

  for (const rec of records) {
    const existing = await prisma.hallOfFameRecord.findUnique({ where: { type: rec.type } });
    if (!existing || rec.value > existing.value) {
      await prisma.hallOfFameRecord.upsert({
        where: { type: rec.type },
        create: { type: rec.type, userId, value: rec.value },
        update: { userId, value: rec.value, achievedAt: new Date() },
      });
    }
  }
}

async function getHallOfFame() {
  const records = await prisma.hallOfFameRecord.findMany({
    include: {
      user: { select: { id: true, username: true, avatar: true, playerLevel: true } },
    },
  });

  const labels = {
    HIGHEST_XP: 'Highest XP Ever',
    HIGHEST_ACCURACY: 'Highest Accuracy Ever',
    LONGEST_STREAK: 'Longest Streak Ever',
    MOST_CHALLENGES_WON: 'Most Challenges Won',
  };

  return records.map((r) => ({
    type: r.type,
    label: labels[r.type] || r.type,
    value: r.value,
    achievedAt: r.achievedAt,
    user: r.user,
  }));
}

async function getRankHistory(userId, limit = 20) {
  const history = await prisma.rankHistory.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });
  return history.map((h) => ({
    id: h.id,
    category: h.category,
    oldRank: h.oldRank,
    newRank: h.newRank,
    changeAmount: h.changeAmount,
    direction: h.changeAmount > 0 ? 'up' : h.changeAmount < 0 ? 'down' : 'same',
    createdAt: h.createdAt,
  }));
}

async function getMyRanks(userId) {
  const stats = await buildUserStats(userId);
  const xp = await getUserPosition(userId, 'XP');
  const level = await getUserPosition(userId, 'LEVEL');
  const coins = await getUserPosition(userId, 'COINS');
  const accuracy = await getUserPosition(userId, 'ACCURACY');
  const weekly = await getWeeklyLeaderboard(userId);
  const friendsXp = await getFriendsLeaderboard(userId, 'XP');

  const snapshots = await prisma.leaderboardSnapshot.findMany({
    where: { userId, rankXP: { not: null } },
    orderBy: { rankXP: 'asc' },
    take: 1,
  });
  const bestRank = snapshots[0]?.rankXP ?? xp?.rank;

  const history = await getRankHistory(userId, 5);

  return {
    stats,
    ranks: { xp, level, coins, accuracy },
    bestRank,
    weeklyRank: weekly.me?.rank,
    friendsRank: friendsXp.me?.rank,
    badges: getBadgesForRank(xp?.rank),
    recentHistory: history,
  };
}

async function searchPlayer(query, viewerId) {
  if (!query || query.length < 2) return null;

  const q = query.trim();
  const user = await prisma.user.findFirst({
    where: {
      OR: [
        { username: { contains: q, mode: 'insensitive' } },
        ...(q.length >= 8 ? [{ id: q }] : []),
      ],
    },
    select: { id: true, username: true, avatar: true, playerLevel: true, xp: true, coins: true },
  });
  if (!user) return null;

  const stats = await buildUserStats(user.id);
  const xpRank = await getUserPosition(user.id, 'XP');
  const levelRank = await getUserPosition(user.id, 'LEVEL');

  if (viewerId) {
    await trackAnalytics(viewerId, 'SEARCH', { searchedUserId: user.id });
  }

  return {
    user: stats,
    ranks: {
      xp: xpRank?.rank,
      level: levelRank?.rank,
    },
  };
}

async function getPlayerProfile(userId) {
  const stats = await buildUserStats(userId);
  if (!stats) return null;

  const achievements = await prisma.userAchievement.count({
    where: { userId, completed: true },
  });

  const xpRank = await getUserPosition(userId, 'XP');
  const snapshots = await prisma.leaderboardSnapshot.findMany({
    where: { userId, rankXP: { not: null } },
    orderBy: { rankXP: 'asc' },
    take: 1,
  });

  return {
    ...stats,
    achievementsEarned: achievements,
    currentRank: xpRank?.rank,
    highestRank: snapshots[0]?.rankXP ?? xpRank?.rank,
    badges: getBadgesForRank(xpRank?.rank),
  };
}

async function getDashboardWidget(userId) {
  const me = await getMyRanks(userId);
  return {
    globalRank: me.ranks.xp?.rank,
    bestRank: me.bestRank,
    weeklyRank: me.weeklyRank,
    friendsRank: me.friendsRank,
    movement: me.ranks.xp?.movement,
    xpToNext: me.ranks.xp?.xpToNext,
    score: me.stats?.xp,
    above: me.ranks.xp?.above,
    badges: me.badges,
  };
}

async function trackAnalytics(userId, eventType, metadata = null) {
  await prisma.leaderboardAnalytics.create({
    data: { userId, eventType, metadata: metadata || undefined },
  });
}

module.exports = {
  getGlobalLeaderboard,
  getFriendsLeaderboard,
  getWeeklyLeaderboard,
  getMonthlyLeaderboard,
  getRankHistory,
  getMyRanks,
  searchPlayer,
  getPlayerProfile,
  getHallOfFame,
  getDashboardWidget,
  updateUserRanks,
  trackAnalytics,
  buildUserStats,
  getUserPosition,
  getHighestLevelNumber,
};
