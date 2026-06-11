const prisma = require('../utils/prisma');
const aiClient = require('../utils/aiClient');
const cache = require('./cacheService');
const { pickFallback } = require('../constants/fallbackChallenges');
const { toDateOnly } = require('../utils/dates');
const { selectChallenge } = require('../modules/difficulty');
const difficultyService = require('./difficultyService');
const performanceService = require('./performanceService');

const CACHE_HOURS = 24;

async function getPlayerHistory(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { playerLevel: true, xp: true },
  });

  const perf = await performanceService.getOrCreatePerformance(userId);
  const profile = await performanceService.getOrCreateSkillProfile(userId);

  const submissions = await prisma.drawingSubmission.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { confidence: true, passed: true },
  });

  const completions = await prisma.levelCompletion.findMany({
    where: { userId, result: 'PASSED' },
    include: { level: { select: { word: true } } },
    take: 100,
  });

  const aiChallenges = await prisma.aiChallenge.findMany({
    where: { userId },
    select: { word: true },
    take: 100,
  });

  const failedSessions = await prisma.gameSession.findMany({
    where: { userId, result: 'FAILED' },
    select: { word: true },
    take: 50,
  });

  const passedCount = perf.totalGames > 0 ? perf.wins : await prisma.gameSession.count({
    where: { userId, result: 'PASSED' },
  });
  const failedCount = perf.totalGames > 0 ? perf.losses : await prisma.gameSession.count({
    where: { userId, result: 'FAILED' },
  });
  const total = perf.totalGames || passedCount + failedCount;

  const avgConf = submissions.length
    ? submissions.reduce((s, c) => s + c.confidence, 0) / submissions.length
    : perf.averageAccuracy > 0
      ? perf.averageAccuracy / 100
      : completions.length
        ? completions.reduce((s, c) => s + c.confidence, 0) / completions.length / 100
        : 0.75;

  let hintUsageRate = 0.3;
  if (perf.averageHintsUsed > 0) {
    hintUsageRate = Math.min(1, perf.averageHintsUsed / 3);
  } else {
    const hintUsages = await prisma.hintUsage.count({ where: { userId } });
    const sessions = await prisma.gameSession.count({
      where: { userId, result: { in: ['PASSED', 'FAILED'] } },
    });
    hintUsageRate = sessions > 0 ? hintUsages / sessions / 3 : 0.3;
  }

  const today = await prisma.dailyChallenge.findUnique({
    where: { date: toDateOnly(new Date()) },
    select: { word: true },
  });

  const completedWords = [
    ...completions.map((c) => c.level?.word || ''),
    ...aiChallenges.map((a) => a.word),
  ].filter(Boolean);

  const failedWords = [
    ...failedSessions.map((s) => s.word),
    ...(await prisma.drawingSubmission.findMany({
      where: { userId, passed: false },
      select: { expectedWord: true },
      take: 30,
    })).map((f) => f.expectedWord),
  ].filter(Boolean);

  return {
    playerLevel: user?.playerLevel ?? 1,
    completedWords,
    failedWords: [...new Set(failedWords)],
    excludeWords: today?.word ? [today.word] : [],
    hintUsageRate: Math.min(1, hintUsageRate),
    accuracy: avgConf || 0.75,
    winRate: total > 0 ? passedCount / total : 0.75,
    recommendedDifficulty: profile.recommendedDifficulty,
    failedWordTimestamps: await performanceService.getFailedWordTimestamps(userId),
  };
}

async function logGeneration(userId, endpoint, source, difficulty, tokens = {}, error = null) {
  await prisma.aiGenerationLog.create({
    data: {
      userId,
      endpoint,
      source,
      difficulty,
      promptTokens: tokens.promptTokens ?? 0,
      completionTokens: tokens.completionTokens ?? 0,
      error,
    },
  });
}

async function getCachedFromDb(userId, levelId) {
  const cutoff = new Date(Date.now() - CACHE_HOURS * 60 * 60 * 1000);
  return prisma.aiChallenge.findFirst({
    where: {
      userId,
      levelId,
      generatedAt: { gte: cutoff },
    },
    orderBy: { generatedAt: 'desc' },
  });
}

async function callAiService(userId, levelId, history) {
  const difficulty = history.recommendedDifficulty || (await difficultyService.getRecommendation(userId)).recommendedDifficulty;

  try {
    const result = await aiClient.generateChallenge({
      playerLevel: history.playerLevel,
      playerHistory: {
        completedWords: history.completedWords,
        failedWords: history.failedWords,
        excludeWords: history.excludeWords,
        hintUsageRate: history.hintUsageRate,
        accuracy: history.accuracy,
        winRate: history.winRate,
        recommendedDifficulty: difficulty,
      },
      userId,
      levelId,
    });
    if (!result.difficulty) result.difficulty = difficulty;
    await logGeneration(userId, 'generate', result.source || 'ai', result.difficulty);
    return result;
  } catch (err) {
    const adaptive = selectChallenge({
      difficulty,
      completedWords: history.completedWords,
      failedWords: history.failedWords,
      failedWordTimestamps: history.failedWordTimestamps || {},
      excludeWords: history.excludeWords,
    });
    const fallback = adaptive.word
      ? adaptive
      : pickFallback(difficulty, [
          ...history.completedWords,
          ...history.failedWords,
          ...history.excludeWords,
        ]);
    await logGeneration(userId, 'generate', fallback.source || 'adaptive', difficulty, {}, err.message);
    return fallback;
  }
}

async function generateChallengeForLevel(userId, levelId) {
  const memKey = cache.challengeKey(userId, levelId);
  const memCached = await cache.get(memKey);
  if (memCached) {
    return { ...memCached, fromCache: true };
  }

  const dbCached = await getCachedFromDb(userId, levelId);
  if (dbCached) {
    const formatted = formatAiChallenge(dbCached);
    await cache.set(memKey, formatted);
    return { ...formatted, fromCache: true };
  }

  const history = await getPlayerHistory(userId);
  const generated = await callAiService(userId, levelId, history);

  const stored = await prisma.aiChallenge.create({
    data: {
      id: generated.challengeId,
      userId,
      levelId,
      word: generated.word,
      clue: generated.clue,
      hint1: generated.hint1,
      hint2: generated.hint2,
      hint3: generated.hint3,
      difficulty: generated.difficulty,
      source: generated.source || 'ai',
    },
  });

  const formatted = formatAiChallenge(stored);
  await cache.set(memKey, formatted);
  return formatted;
}

function formatAiChallenge(record) {
  return {
    challengeId: record.id,
    word: record.word,
    clue: record.clue,
    hint1: record.hint1,
    hint2: record.hint2,
    hint3: record.hint3,
    difficulty: record.difficulty,
    source: record.source,
    isAiGenerated: true,
  };
}

async function getFailureFeedback(expectedWord, predictedWord, confidence) {
  try {
    const result = await aiClient.generateFeedback({
      expectedWord,
      predictedWord,
      confidence: confidence / 100,
    });
    return result.feedback;
  } catch {
    return `Your sketch resembled ${predictedWord}. Try emphasizing features unique to ${expectedWord}.`;
  }
}

async function getAdminAnalytics() {
  const [logs, challenges, bySource, byDifficulty] = await Promise.all([
    prisma.aiGenerationLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: { user: { select: { username: true } } },
    }),
    prisma.aiChallenge.findMany({
      orderBy: { generatedAt: 'desc' },
      take: 30,
      include: { user: { select: { username: true } } },
    }),
    prisma.aiGenerationLog.groupBy({
      by: ['source'],
      _count: { id: true },
    }),
    prisma.aiChallenge.groupBy({
      by: ['difficulty'],
      _count: { id: true },
    }),
  ]);

  let aiStats = {};
  try {
    aiStats = await aiClient.getAdminStats();
  } catch {
    aiStats = { error: 'AI service unavailable' };
  }

  const totalChallenges = await prisma.aiChallenge.count();
  const completionRate = await prisma.gameSession.count({
    where: { aiChallengeId: { not: null }, result: 'PASSED' },
  });
  const aiSessions = await prisma.gameSession.count({
    where: { aiChallengeId: { not: null } },
  });

  return {
    totalChallenges,
    completionRate: aiSessions > 0 ? Math.round((completionRate / aiSessions) * 100) : 0,
    sourceDistribution: bySource.map((s) => ({ source: s.source, count: s._count.id })),
    difficultyDistribution: byDifficulty.map((d) => ({
      difficulty: d.difficulty,
      count: d._count.id,
    })),
    recentChallenges: challenges,
    recentLogs: logs,
    aiServiceStats: aiStats,
  };
}

module.exports = {
  generateChallengeForLevel,
  getPlayerHistory,
  getFailureFeedback,
  getAdminAnalytics,
  formatAiChallenge,
};
