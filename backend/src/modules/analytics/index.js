const kpi = require('./kpi');
const prisma = require('../../utils/prisma');
const recognitionService = require('../../services/recognitionService');
const difficultyService = require('../../services/difficultyService');
const aiChallengeService = require('../../services/aiChallengeService');

async function getGameplayAnalytics() {
  const [sessions, wins, losses, hintDist, rewards] = await Promise.all([
    prisma.gameSession.count(),
    prisma.gameSession.count({ where: { result: 'PASSED' } }),
    prisma.gameSession.count({ where: { result: 'FAILED' } }),
    prisma.hintUsage.groupBy({
      by: ['hintType'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    }),
    prisma.rewardTransaction.groupBy({
      by: ['rewardType'],
      _sum: { amount: true },
    }),
  ]);

  const completion = await kpi.getCompletionRate();

  return {
    gamesPlayed: sessions,
    wins,
    losses,
    passRate: completion.passRate,
    failureRate: sessions > 0 ? Math.round((losses / sessions) * 100) : 0,
    completionRate: completion.completionRate,
    hintUsage: hintDist.map((h) => ({ type: h.hintType, count: h._count.id })),
    rewardsDistributed: rewards.map((r) => ({
      type: r.rewardType,
      total: r._sum.amount ?? 0,
    })),
  };
}

async function getRetentionAnalytics() {
  const [dau, mau, wau, retention, dauTrend] = await Promise.all([
    kpi.calculateDAU(),
    kpi.calculateMAU(),
    kpi.calculateWAU(),
    kpi.calculateRetention(),
    kpi.getDailyActiveTrend(30),
  ]);

  return {
    dau,
    mau,
    wau,
    dauMauRatio: mau > 0 ? Math.round((dau / mau) * 100) : 0,
    retention,
    churnRate: 100 - retention.day7,
    dauTrend,
  };
}

async function getFriendsAnalytics() {
  const [sent, accepted, challenges, completed] = await Promise.all([
    prisma.analyticsEvent.count({ where: { eventType: 'FRIEND_REQUEST_SENT' } }),
    prisma.analyticsEvent.count({ where: { eventType: 'FRIEND_REQUEST_ACCEPTED' } }),
    prisma.friendChallenge.count(),
    prisma.friendChallenge.count({ where: { status: 'COMPLETED' } }),
  ]);
  return { friendRequests: sent, acceptedRequests: accepted, friendChallenges: challenges, challengesCompleted: completed };
}

async function getAchievementAnalytics() {
  const unlocked = await prisma.userAchievement.groupBy({
    by: ['achievementId'],
    where: { completed: true },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
  });

  const achievements = await prisma.achievement.findMany({
    select: { id: true, name: true, slug: true },
  });
  const nameMap = Object.fromEntries(achievements.map((a) => [a.id, a.name]));

  const totalUsers = await prisma.user.count();

  return unlocked.map((u) => ({
    achievement: nameMap[u.achievementId] ?? u.achievementId,
    unlocks: u._count.id,
    rate: totalUsers > 0 ? Math.round((u._count.id / totalUsers) * 100) : 0,
  }));
}

async function getFullAnalytics() {
  const [kpis, gameplay, retention, friends, achievements] = await Promise.all([
    getDashboardKPIs(),
    getGameplayAnalytics(),
    getRetentionAnalytics(),
    getFriendsAnalytics(),
    getAchievementAnalytics(),
  ]);
  return { kpis, gameplay, retention, friends, achievements };
}

async function getDashboardKPIs() {
  const [
    totalUsers,
    dau,
    mau,
    gamesPlayed,
    levelsCompleted,
    rewardSums,
    avgAccuracy,
    sessionStats,
    retention,
  ] = await Promise.all([
    prisma.user.count(),
    kpi.calculateDAU(),
    kpi.calculateMAU(),
    prisma.gameSession.count({ where: { result: { in: ['PASSED', 'FAILED'] } } }),
    prisma.levelCompletion.count(),
    prisma.rewardTransaction.groupBy({ by: ['rewardType'], _sum: { amount: true } }),
    prisma.drawingSubmission.aggregate({ _avg: { confidence: true } }),
    kpi.getSessionDurationStats(),
    kpi.calculateRetention(),
  ]);

  const coins = rewardSums.find((r) => r.rewardType === 'COINS')?._sum.amount ?? 0;
  const diamonds = rewardSums.find((r) => r.rewardType === 'DIAMONDS')?._sum.amount ?? 0;

  return {
    totalUsers,
    activeUsers: dau,
    dau,
    mau,
    wau: await kpi.calculateWAU(),
    retention: retention.day7,
    gamesPlayed,
    levelsCompleted,
    coinsDistributed: coins,
    diamondsDistributed: diamonds,
    averageAccuracy: Math.round((avgAccuracy._avg.confidence ?? 0) * 100),
    averageSessionDuration: sessionStats.average,
    medianSessionDuration: sessionStats.median,
  };
}

async function getGamesTrend(days = 14) {
  const gamesTrend = [];
  for (let i = days - 1; i >= 0; i--) {
    const d = kpi.daysAgo(i);
    const dayStart = kpi.startOfDay(d);
    const next = new Date(dayStart);
    next.setUTCDate(next.getUTCDate() + 1);
    const count = await prisma.gameSession.count({
      where: { startedAt: { gte: dayStart, lt: next }, result: { in: ['PASSED', 'FAILED'] } },
    });
    gamesTrend.push({ date: dayStart.toISOString().slice(0, 10), games: count });
  }
  return gamesTrend;
}

async function buildDashboard() {
  const [kpis, userGrowth, dauTrend, recentActivity, gameplay, retention, gamesTrend] =
    await Promise.all([
      getDashboardKPIs(),
      kpi.getUserGrowth(14),
      kpi.getDailyActiveTrend(14),
      require('../../services/eventService').getRecentActivity(25),
      getGameplayAnalytics(),
      kpi.calculateRetention(),
      getGamesTrend(14),
    ]);

  return {
    kpis,
    charts: {
      userGrowth,
      dailyActiveUsers: dauTrend,
      gamesPlayed: gamesTrend,
      hintUsage: gameplay.hintUsage,
      retentionCurve: [
        { day: 'Day 1', rate: retention.day1 },
        { day: 'Day 7', rate: retention.day7 },
        { day: 'Day 30', rate: retention.day30 },
      ],
    },
    recentActivity,
  };
}

async function getDashboard() {
  const cache = require('../../services/cacheService');
  const { value } = await cache.getOrSet(
    cache.analyticsKey('dashboard'),
    buildDashboard,
    cache.TTL.ANALYTICS
  );
  return value;
}

async function getAiAnalytics() {
  const [recognition, adaptive, aiChallenges] = await Promise.all([
    recognitionService.getRecognitionAnalytics(),
    difficultyService.getAdaptiveAnalytics(),
    aiChallengeService.getAdminAnalytics(),
  ]);
  return { recognition, adaptive, aiChallenges };
}

module.exports = {
  getDashboard,
  getDashboardKPIs,
  getFullAnalytics,
  getGameplayAnalytics,
  getRetentionAnalytics,
  getFriendsAnalytics,
  getAchievementAnalytics,
  getAiAnalytics,
  ...kpi,
};
