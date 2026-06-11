const prisma = require('../utils/prisma');
const aiClient = require('../utils/aiClient');
const { recommendDifficulty, skillTierFromAccuracy } = require('../modules/difficulty');
const performanceService = require('./performanceService');

async function getRecommendation(userId) {
  const perf = await performanceService.getOrCreatePerformance(userId);
  const profile = await performanceService.getOrCreateSkillProfile(userId);
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { playerLevel: true },
  });

  const winRate = perf.totalGames > 0 ? perf.wins / perf.totalGames : 0.75;

  let recommended = profile.recommendedDifficulty;
  try {
    const aiResult = await aiClient.recommendDifficulty({
      playerLevel: user?.playerLevel ?? 1,
      accuracy: perf.averageAccuracy / 100 || 0.75,
      winRate,
      hintUsage: Math.min(1, perf.averageHintsUsed / 3),
    });
    if (aiResult?.difficulty) recommended = aiResult.difficulty;
  } catch {
    const local = recommendDifficulty({
      playerLevel: user?.playerLevel ?? 1,
      averageAccuracy: perf.averageAccuracy || 75,
      winRate,
      averageHintsUsed: perf.averageHintsUsed,
      averageCompletionTime: perf.averageCompletionTime,
      currentDifficulty: perf.currentDifficulty,
    });
    recommended = local.recommendedDifficulty;
  }

  return {
    currentDifficulty: perf.currentDifficulty,
    recommendedDifficulty: recommended,
    skillScore: profile.skillScore,
    skillTier: skillTierFromAccuracy(perf.averageAccuracy || 75),
    stats: {
      totalGames: perf.totalGames,
      winRate: Math.round(winRate * 100),
      averageAccuracy: Math.round(perf.averageAccuracy),
      averageHintsUsed: Math.round(perf.averageHintsUsed * 10) / 10,
      averageCompletionTime: Math.round(perf.averageCompletionTime),
    },
  };
}

async function getAdaptiveAnalytics() {
  const [perfAgg, profiles, hintDist, failedWords, successWords] = await Promise.all([
    prisma.playerPerformance.aggregate({
      _avg: {
        averageAccuracy: true,
        averageHintsUsed: true,
        averageCompletionTime: true,
      },
      _sum: { wins: true, losses: true, totalGames: true },
    }),
    prisma.playerSkillProfile.groupBy({
      by: ['recommendedDifficulty'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    }),
    prisma.hintUsage.groupBy({
      by: ['hintType'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
    }),
    prisma.drawingSubmission.groupBy({
      by: ['expectedWord'],
      where: { passed: false },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
    prisma.drawingSubmission.groupBy({
      by: ['expectedWord'],
      where: { passed: true },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 10,
    }),
  ]);

  const totalGames = perfAgg._sum.totalGames ?? 0;
  const wins = perfAgg._sum.wins ?? 0;

  return {
    averageAccuracy: Math.round(perfAgg._avg.averageAccuracy ?? 0),
    averageWinRate: totalGames > 0 ? Math.round((wins / totalGames) * 100) : 0,
    averageHintsUsed: Math.round((perfAgg._avg.averageHintsUsed ?? 0) * 10) / 10,
    averageCompletionTime: Math.round(perfAgg._avg.averageCompletionTime ?? 0),
    difficultyDistribution: profiles.map((p) => ({
      difficulty: p.recommendedDifficulty,
      count: p._count.id,
    })),
    hintUsageDistribution: hintDist.map((h) => ({
      hintType: h.hintType,
      count: h._count.id,
    })),
    mostFailedWords: failedWords.map((w) => ({
      word: w.expectedWord,
      count: w._count.id,
    })),
    mostSuccessfulWords: successWords.map((w) => ({
      word: w.expectedWord,
      count: w._count.id,
    })),
    totalPlayersTracked: await prisma.playerPerformance.count(),
  };
}

module.exports = { getRecommendation, getAdaptiveAnalytics };
