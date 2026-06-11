const prisma = require('../utils/prisma');
const { recommendDifficulty } = require('../modules/difficulty');

async function getOrCreatePerformance(userId) {
  let perf = await prisma.playerPerformance.findUnique({ where: { userId } });
  if (!perf) {
    perf = await prisma.playerPerformance.create({
      data: { userId, currentDifficulty: 'intermediate' },
    });
  }
  return perf;
}

async function getOrCreateSkillProfile(userId) {
  let profile = await prisma.playerSkillProfile.findUnique({ where: { userId } });
  if (!profile) {
    profile = await prisma.playerSkillProfile.create({
      data: { userId, skillScore: 50, recommendedDifficulty: 'intermediate' },
    });
  }
  return profile;
}

async function updateHintPreference(userId, hintType) {
  const counts = await prisma.hintUsage.groupBy({
    by: ['hintType'],
    where: { userId },
    _count: { id: true },
    orderBy: { _count: { id: 'desc' } },
    take: 1,
  });
  const mostUsed = counts[0]?.hintType || hintType;
  await prisma.playerPerformance.update({
    where: { userId },
    data: { mostUsedHintType: mostUsed },
  });
}

async function recordGameResult(userId, {
  passed,
  confidence,
  timeTaken,
  hintsUsed,
  difficulty,
}) {
  const perf = await getOrCreatePerformance(userId);
  const totalGames = perf.totalGames + 1;
  const wins = perf.wins + (passed ? 1 : 0);
  const losses = perf.losses + (passed ? 0 : 1);
  const confidencePct = confidence <= 1 ? confidence * 100 : confidence;

  const averageAccuracy =
    (perf.averageAccuracy * perf.totalGames + confidencePct) / totalGames;
  const averageCompletionTime =
    (perf.averageCompletionTime * perf.totalGames + timeTaken) / totalGames;
  const averageHintsUsed =
    (perf.averageHintsUsed * perf.totalGames + hintsUsed) / totalGames;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { playerLevel: true },
  });

  const updatedPerf = await prisma.playerPerformance.update({
    where: { userId },
    data: {
      totalGames,
      wins,
      losses,
      averageAccuracy,
      averageCompletionTime,
      averageHintsUsed,
      highestConfidence: Math.max(perf.highestConfidence, confidencePct),
      currentDifficulty: difficulty || perf.currentDifficulty,
    },
  });

  const winRate = totalGames > 0 ? wins / totalGames : 0;
  const recommendation = recommendDifficulty({
    playerLevel: user?.playerLevel ?? 1,
    averageAccuracy,
    winRate,
    averageHintsUsed,
    averageCompletionTime,
    currentDifficulty: updatedPerf.currentDifficulty,
  });

  await prisma.playerSkillProfile.upsert({
    where: { userId },
    create: {
      userId,
      skillScore: recommendation.skillScore,
      recommendedDifficulty: recommendation.recommendedDifficulty,
    },
    update: {
      skillScore: recommendation.skillScore,
      recommendedDifficulty: recommendation.recommendedDifficulty,
    },
  });

  await prisma.playerPerformance.update({
    where: { userId },
    data: { currentDifficulty: recommendation.recommendedDifficulty },
  });

  return { performance: updatedPerf, recommendation };
}

async function getFailedWordTimestamps(userId) {
  const failures = await prisma.drawingSubmission.findMany({
    where: { userId, passed: false },
    orderBy: { createdAt: 'desc' },
    take: 50,
    select: { expectedWord: true, createdAt: true },
  });
  const map = {};
  for (const f of failures) {
    const key = f.expectedWord.toLowerCase();
    if (!map[key]) map[key] = f.createdAt;
  }
  return map;
}

module.exports = {
  getOrCreatePerformance,
  getOrCreateSkillProfile,
  recordGameResult,
  updateHintPreference,
  getFailedWordTimestamps,
};
