const prisma = require('../utils/prisma');
const { selectChallenge } = require('../modules/difficulty');
const performanceService = require('./performanceService');
const difficultyService = require('./difficultyService');
const { toDateOnly } = require('../utils/dates');

async function getPlayerWordHistory(userId) {
  const [completions, aiChallenges, failedSubs, today] = await Promise.all([
    prisma.levelCompletion.findMany({
      where: { userId, result: 'PASSED' },
      include: { level: { select: { word: true } } },
      take: 100,
    }),
    prisma.aiChallenge.findMany({
      where: { userId },
      select: { word: true },
      take: 100,
    }),
    prisma.drawingSubmission.findMany({
      where: { userId, passed: false },
      select: { expectedWord: true },
      take: 50,
    }),
    prisma.dailyChallenge.findUnique({
      where: { date: toDateOnly(new Date()) },
      select: { word: true },
    }),
  ]);

  const completedWords = [
    ...completions.map((c) => c.level?.word || ''),
    ...aiChallenges.map((a) => a.word),
  ].filter(Boolean);

  const failedWords = [
    ...failedSubs.map((f) => f.expectedWord),
    ...(await prisma.gameSession.findMany({
      where: { userId, result: 'FAILED' },
      select: { word: true },
      take: 50,
    })).map((s) => s.word),
  ].filter(Boolean);

  return {
    completedWords,
    failedWords: [...new Set(failedWords)],
    excludeWords: today?.word ? [today.word] : [],
    failedWordTimestamps: await performanceService.getFailedWordTimestamps(userId),
  };
}

async function getNextChallenge(userId) {
  const recommendation = await difficultyService.getRecommendation(userId);
  const history = await getPlayerWordHistory(userId);

  const challenge = selectChallenge({
    difficulty: recommendation.recommendedDifficulty,
    completedWords: history.completedWords,
    failedWords: history.failedWords,
    failedWordTimestamps: history.failedWordTimestamps,
    excludeWords: history.excludeWords,
  });

  return {
    word: challenge.word,
    difficulty: challenge.difficulty,
    reason: challenge.reason,
    skillScore: recommendation.skillScore,
    currentDifficulty: recommendation.currentDifficulty,
    recommendedDifficulty: recommendation.recommendedDifficulty,
    clue: challenge.clue,
    hint1: challenge.hint1,
    hint2: challenge.hint2,
    hint3: challenge.hint3,
    source: challenge.source,
  };
}

module.exports = { getNextChallenge, getPlayerWordHistory };
