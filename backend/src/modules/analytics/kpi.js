const prisma = require('../../utils/prisma');

function startOfDay(date = new Date()) {
  const d = new Date(date);
  d.setUTCHours(0, 0, 0, 0);
  return d;
}

function daysAgo(n) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() - n);
  return d;
}

async function getActiveUsers(since) {
  const sessions = await prisma.gameSession.findMany({
    where: { startedAt: { gte: since } },
    select: { userId: true },
    distinct: ['userId'],
  });
  const logins = await prisma.analyticsEvent.findMany({
    where: { eventType: 'LOGIN', createdAt: { gte: since } },
    select: { userId: true },
    distinct: ['userId'],
  });
  const ids = new Set([
    ...sessions.map((s) => s.userId),
    ...logins.map((l) => l.userId).filter(Boolean),
  ]);
  return ids.size;
}

async function calculateDAU() {
  return getActiveUsers(startOfDay());
}

async function calculateWAU() {
  return getActiveUsers(daysAgo(7));
}

async function calculateMAU() {
  return getActiveUsers(daysAgo(30));
}

async function calculateRetention() {
  const cohortStart = daysAgo(30);
  const cohortUsers = await prisma.user.findMany({
    where: { createdAt: { gte: cohortStart } },
    select: { id: true, createdAt: true },
  });

  if (!cohortUsers.length) {
    return { day1: 0, day7: 0, day30: 0, cohortSize: 0 };
  }

  const cohortIds = cohortUsers.map((u) => u.id);
  const events = await prisma.analyticsEvent.findMany({
    where: {
      userId: { in: cohortIds },
      eventType: { in: ['LOGIN', 'LEVEL_STARTED', 'LEVEL_COMPLETED'] },
    },
    select: { userId: true, createdAt: true },
  });

  const activityByUser = {};
  for (const e of events) {
    if (!e.userId) continue;
    if (!activityByUser[e.userId]) activityByUser[e.userId] = [];
    activityByUser[e.userId].push(e.createdAt);
  }

  let day1 = 0;
  let day7 = 0;
  let day30 = 0;

  for (const user of cohortUsers) {
    const acts = activityByUser[user.id] || [];
    const joined = user.createdAt.getTime();
    const returned = (days) =>
      acts.some((a) => {
        const diff = (a.getTime() - joined) / (1000 * 60 * 60 * 24);
        return diff >= days - 0.5 && diff <= days + 1.5;
      });

    if (returned(1)) day1++;
    if (returned(7)) day7++;
    if (returned(30)) day30++;
  }

  const size = cohortUsers.length;
  return {
    day1: Math.round((day1 / size) * 100),
    day7: Math.round((day7 / size) * 100),
    day30: Math.round((day30 / size) * 100),
    cohortSize: size,
  };
}

async function getSessionDurationStats() {
  const sessions = await prisma.userSession.findMany({
    where: { duration: { not: null } },
    select: { duration: true },
    take: 500,
    orderBy: { startedAt: 'desc' },
  });

  const gameSessions = await prisma.gameSession.findMany({
    where: { completedAt: { not: null }, timeTaken: { gt: 0 } },
    select: { timeTaken: true },
    take: 500,
    orderBy: { startedAt: 'desc' },
  });

  const durations = [
    ...sessions.map((s) => s.duration),
    ...gameSessions.map((g) => g.timeTaken),
  ].filter(Boolean);

  if (!durations.length) return { average: 0, median: 0 };

  durations.sort((a, b) => a - b);
  const average = Math.round(durations.reduce((s, d) => s + d, 0) / durations.length);
  const median = durations[Math.floor(durations.length / 2)];
  return { average, median };
}

async function getCompletionRate() {
  const started = await prisma.gameSession.count({
    where: { result: { in: ['PASSED', 'FAILED', 'PENDING'] } },
  });
  const completed = await prisma.gameSession.count({
    where: { result: { in: ['PASSED', 'FAILED'] } },
  });
  const passed = await prisma.gameSession.count({ where: { result: 'PASSED' } });
  return {
    started,
    completed,
    completionRate: started > 0 ? Math.round((completed / started) * 100) : 0,
    passRate: completed > 0 ? Math.round((passed / completed) * 100) : 0,
  };
}

async function getUserGrowth(days = 14) {
  const since = daysAgo(days);
  const users = await prisma.user.findMany({
    where: { createdAt: { gte: since } },
    select: { createdAt: true },
    orderBy: { createdAt: 'asc' },
  });

  const buckets = {};
  for (let i = 0; i < days; i++) {
    const d = daysAgo(days - i - 1);
    buckets[d.toISOString().slice(0, 10)] = 0;
  }
  for (const u of users) {
    const key = u.createdAt.toISOString().slice(0, 10);
    if (buckets[key] !== undefined) buckets[key]++;
  }
  return Object.entries(buckets).map(([date, count]) => ({ date, count }));
}

async function getDailyActiveTrend(days = 14) {
  const result = [];
  for (let i = days - 1; i >= 0; i--) {
    const dayStart = startOfDay(daysAgo(i));
    const dayEnd = new Date(dayStart);
    dayEnd.setUTCDate(dayEnd.getUTCDate() + 1);
    const count = await prisma.gameSession.findMany({
      where: { startedAt: { gte: dayStart, lt: dayEnd } },
      select: { userId: true },
      distinct: ['userId'],
    });
    result.push({ date: dayStart.toISOString().slice(0, 10), dau: count.length });
  }
  return result;
}

module.exports = {
  startOfDay,
  daysAgo,
  calculateDAU,
  calculateWAU,
  calculateMAU,
  calculateRetention,
  getSessionDurationStats,
  getCompletionRate,
  getUserGrowth,
  getDailyActiveTrend,
};
