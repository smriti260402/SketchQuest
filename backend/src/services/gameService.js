const prisma = require('../utils/prisma');
const { getDifficultyConfig } = require('../constants/game');
const progressService = require('./progressService');
const economyService = require('./economyService');
const hintService = require('./hintService');
const aiChallengeService = require('./aiChallengeService');
const recognitionService = require('./recognitionService');
const performanceService = require('./performanceService');
const difficultyService = require('./difficultyService');
const { logEvent } = require('./eventService');

function formatChallenge(level) {
  const config = getDifficultyConfig(level.difficulty);
  return {
    level: level.levelNumber,
    levelId: level.id,
    worldId: level.worldId,
    name: level.name,
    difficulty: level.difficulty,
    word: level.word,
    clue: level.clue,
    hint1: level.hint1,
    timeLimit: config.timeLimit,
    passThreshold: config.passThreshold,
  };
}

async function getLevelById(levelId) {
  const level = await prisma.level.findFirst({
    where: { OR: [{ id: levelId }, { levelNumber: parseInt(levelId, 10) || -1 }] },
    include: { world: true },
  });
  if (!level) {
    const err = new Error('Level not found');
    err.status = 404;
    throw err;
  }
  return level;
}

async function getChallenge(levelId) {
  const level = await getLevelById(levelId);
  return formatChallenge(level);
}

async function startSession(userId, levelId) {
  const canPlay = await progressService.canPlayLevel(userId, levelId);
  if (!canPlay) {
    const err = new Error('Level is locked');
    err.status = 403;
    throw err;
  }

  const level = await getLevelById(levelId);
  const aiChallenge = await aiChallengeService.generateChallengeForLevel(userId, level.id);
  const config = getDifficultyConfig(aiChallenge.difficulty || level.difficulty);

  const session = await prisma.gameSession.create({
    data: {
      userId,
      levelId: level.id,
      aiChallengeId: aiChallenge.challengeId,
      word: aiChallenge.word,
      result: 'PENDING',
    },
  });

  await prisma.hintUsage.create({
    data: {
      userId,
      sessionId: session.id,
      levelId: level.id,
      hintType: 'FREE_HINT',
      cost: 0,
    },
  });

  const sessionWithHints = await prisma.gameSession.findUnique({
    where: { id: session.id },
    include: { level: true, aiChallenge: true, hintUsages: true },
  });

  const wallet = await economyService.getWallet(userId);

  await logEvent('LEVEL_STARTED', userId, {
    levelId: level.id,
    levelNumber: level.levelNumber,
    word: aiChallenge.word,
  });

  return {
    sessionId: session.id,
    ...formatChallenge(level),
    word: aiChallenge.word,
    clue: aiChallenge.clue,
    hint1: aiChallenge.hint1,
    difficulty: aiChallenge.difficulty,
    timeLimit: config.timeLimit,
    hintState: await hintService.formatHintState(sessionWithHints, userId),
    wallet,
    isAiGenerated: true,
    aiSource: aiChallenge.source,
    fromCache: aiChallenge.fromCache ?? false,
    hintsRemaining: 3,
  };
}

async function submitDrawing(userId, { sessionId, drawing, timeRemaining }) {
  const session = await prisma.gameSession.findFirst({
    where: { id: sessionId, userId, result: 'PENDING' },
    include: {
      level: { include: { world: true } },
      aiChallenge: true,
      hintUsages: true,
    },
  });

  if (!session) {
    const err = new Error('Session not found or already completed');
    err.status = 404;
    throw err;
  }

  const difficulty = session.aiChallenge?.difficulty || session.level.difficulty;
  const config = getDifficultyConfig(difficulty);
  const timeLimit = config.timeLimit;
  const timeTaken = Math.max(0, timeLimit - (timeRemaining ?? 0));
  const paidHintsUsed = hintService.countPaidHints(session.hintUsages);
  const { total: hintPenalty, breakdown: hintPenaltyBreakdown } =
    hintService.calculateHintPenalties(session.hintUsages);

  const evalResult = await recognitionService.evaluateSubmission({
    userId,
    image: drawing,
    expectedWord: session.word,
    difficulty,
    levelId: session.level.id,
    sessionId,
    timeTaken,
    timeLimit,
    hintsUsed: paidHintsUsed,
  });

  const {
    prediction,
    confidence,
    passed,
    topPredictions,
    source: recognitionSource,
    matchedBy,
    score,
    scoreBreakdown: evalScoreBreakdown,
    feedback,
  } = evalResult;

  await prisma.gameSession.update({
    where: { id: sessionId },
    data: {
      score,
      timeTaken,
      hintsUsed: paidHintsUsed,
      result: passed ? 'PASSED' : 'FAILED',
      completedAt: new Date(),
    },
  });

  let progression = null;
  let economy = null;
  let worldRewards = null;

  if (passed) {
    progression = await progressService.recordLevelCompletion(userId, session.level, {
      passed,
      score,
      confidence,
      timeTaken,
      hintsUsed: paidHintsUsed,
    });

    economy = await economyService.awardLevelCompletion(userId, session.level, {
      confidence,
      hintsUsed: paidHintsUsed,
      isFirstAttempt: progression.isFirstAttempt,
      sessionId,
    });

    if (progression.worldCompleted) {
      worldRewards = await economyService.awardWorldCompletion(
        userId,
        progression.worldOrder ?? session.level.world.order,
        session.level.worldId
      );
    }
  }

  const levelUp = economy?.levelUp || worldRewards?.levelUp || null;

  let newlyUnlockedAchievements = [];
  if (passed) {
    const achievementService = require('./achievementService');
    const activityService = require('./activityService');
    newlyUnlockedAchievements = await achievementService.evaluateAchievements(userId);
    const user = await prisma.user.findUnique({ where: { id: userId } });
    await activityService.logActivity(
      userId,
      'LEVEL_COMPLETE',
      `${user.username} completed Level ${session.level.levelNumber}`
    );
    const leaderboardService = require('./leaderboardService');
    leaderboardService.updateUserRanks(userId).catch(() => {});
  }

  await logEvent(passed ? 'LEVEL_COMPLETED' : 'LEVEL_FAILED', userId, {
    levelId: session.level.id,
    word: session.word,
    score,
    confidence,
  });

  const skillUpdate = await performanceService.recordGameResult(userId, {
    passed,
    confidence,
    timeTaken,
    hintsUsed: paidHintsUsed,
    difficulty,
  });

  const difficultyRecommendation = await difficultyService.getRecommendation(userId);

  return {
    prediction,
    confidence,
    passed,
    matchedBy,
    result: passed ? 'PASS' : 'FAIL',
    correctWord: session.word,
    aiFeedback: feedback,
    score,
    hintPenalty,
    hintPenaltyBreakdown,
    coinsSpent: session.coinsSpent,
    diamondsSpent: session.diamondsSpent,
    scoreBreakdown: {
      ...evalScoreBreakdown,
      hintPenalties: hintPenalty,
      coinsSpent: session.coinsSpent,
      diamondsSpent: session.diamondsSpent,
    },
    timeTaken,
    hintsUsed: paidHintsUsed,
    timeBonus: evalScoreBreakdown.timeBonus,
    hintBonus: evalScoreBreakdown.hintBonus,
    recognitionScore: evalScoreBreakdown.recognitionScore,
    skillScore: skillUpdate.recommendation.skillScore,
    recommendedDifficulty: difficultyRecommendation.recommendedDifficulty,
    sessionId,
    level: session.level.levelNumber,
    levelId: session.level.id,
    worldId: session.level.worldId,
    worldName: session.level.world.name,
    nextLevelId: progression?.nextLevelId ?? null,
    nextLevelNumber: progression?.nextLevelNumber ?? null,
    worldUnlocked: progression?.worldUnlocked ?? false,
    worldCompleted: progression?.worldCompleted ?? false,
    perfect: progression?.perfect ?? false,
    unlockedWorldName: progression?.worldUnlocked
      ? (
          await prisma.world.findFirst({
            where: { order: session.level.world.order + 1 },
          })
        )?.name
      : null,
    drawingReceived: Boolean(drawing),
    topPredictions,
    recognitionSource,
    economy,
    worldRewards,
    levelUp,
    wallet: worldRewards?.wallet ?? economy?.wallet ?? null,
    newlyUnlockedAchievements,
  };
}

async function failSession(userId, { sessionId, timeTaken }) {
  const session = await prisma.gameSession.findFirst({
    where: { id: sessionId, userId, result: 'PENDING' },
    include: { level: { include: { world: true } } },
  });

  if (!session) {
    const err = new Error('Session not found');
    err.status = 404;
    throw err;
  }

  await prisma.gameSession.update({
    where: { id: sessionId },
    data: {
      result: 'FAILED',
      timeTaken: timeTaken ?? getDifficultyConfig(session.level.difficulty).timeLimit,
      score: 0,
      completedAt: new Date(),
    },
  });

  return {
    passed: false,
    result: 'FAIL',
    correctWord: session.word,
    confidence: 0,
    prediction: 'timeout',
    score: 0,
    timeTaken: timeTaken ?? 0,
    hintsUsed: session.hintsUsed,
    coinsSpent: session.coinsSpent,
    diamondsSpent: session.diamondsSpent,
    levelId: session.level.id,
    worldId: session.level.worldId,
  };
}

async function getDashboardStats(userId) {
  const overall = await progressService.getOverallStats(userId);
  const hintStats = await hintService.getHintAnalytics(userId);
  return { ...overall, ...hintStats };
}

async function generateChallenge(userId, levelId) {
  const canPlay = await progressService.canPlayLevel(userId, levelId);
  if (!canPlay) {
    const err = new Error('Level is locked');
    err.status = 403;
    throw err;
  }
  const level = await getLevelById(levelId);
  const challenge = await aiChallengeService.generateChallengeForLevel(userId, level.id);
  return {
    levelId: level.id,
    levelNumber: level.levelNumber,
    levelName: level.name,
    ...challenge,
  };
}

module.exports = {
  getChallenge,
  startSession,
  submitDrawing,
  failSession,
  getDashboardStats,
  generateChallenge,
};
