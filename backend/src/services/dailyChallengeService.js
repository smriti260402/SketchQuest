const prisma = require('../utils/prisma');
const { getDifficultyConfig } = require('../constants/game');
const recognitionService = require('./recognitionService');
const performanceService = require('./performanceService');
const { CHALLENGE_POOL, DAILY_REWARDS } = require('../constants/dailyChallenge');
const { toDateOnly, formatDateKey } = require('../utils/dates');
const hintService = require('./hintService');
const streakService = require('./streakService');
const economyService = require('./economyService');
const { calculatePlayerLevel } = require('../utils/playerLevel');

function pickChallengeForDate(date) {
  const key = formatDateKey(date);
  let hash = 0;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
  }
  return CHALLENGE_POOL[hash % CHALLENGE_POOL.length];
}

async function ensureTodayChallenge(date = new Date()) {
  const today = toDateOnly(date);
  let challenge = await prisma.dailyChallenge.findUnique({ where: { date: today } });
  if (challenge) return challenge;

  const picked = pickChallengeForDate(today);
  challenge = await prisma.dailyChallenge.create({
    data: {
      date: today,
      word: picked.word,
      clue: picked.clue,
      hint1: picked.hint1,
      hint2: picked.hint2,
      hint3: picked.hint3,
      difficulty: picked.difficulty,
    },
  });
  return challenge;
}

async function getUserAttempt(userId, challengeId) {
  return prisma.userDailyChallenge.findUnique({
    where: { userId_dailyChallengeId: { userId, dailyChallengeId: challengeId } },
  });
}

async function invalidateTodayCache(userId) {
  const cache = require('./cacheService');
  const todayKey = formatDateKey(new Date());
  await cache.del(cache.dailyChallengeKey(`${todayKey}:${userId}`));
}

async function getTodayForUser(userId) {
  const cache = require('./cacheService');
  const todayKey = formatDateKey(new Date());
  const cacheKey = cache.dailyChallengeKey(`${todayKey}:${userId}`);
  const { value } = await cache.getOrSet(
    cacheKey,
    async () => buildTodayForUser(userId),
    cache.TTL.DAILY_CHALLENGE
  );
  return value;
}

async function buildTodayForUser(userId) {
  const challenge = await ensureTodayChallenge();
  const attempt = await getUserAttempt(userId, challenge.id);
  const streak = await streakService.getStreakInfo(userId);

  return {
    challenge: {
      id: challenge.id,
      date: challenge.date,
      word: challenge.word,
      clue: challenge.clue,
      difficulty: challenge.difficulty,
      rewards: DAILY_REWARDS,
    },
    attempt: attempt
      ? {
          completed: attempt.completed,
          rewardClaimed: attempt.rewardClaimed,
          score: attempt.score,
          completedAt: attempt.completedAt,
        }
      : null,
    streak,
    canStart: !attempt?.rewardClaimed,
    canClaim: attempt?.completed && !attempt?.rewardClaimed,
    completedToday: attempt?.rewardClaimed ?? false,
  };
}

async function formatDailySession(challenge, session, wallet, userId) {
  const config = getDifficultyConfig(challenge.difficulty);
  return {
    sessionId: session.id,
    mode: 'daily',
    challengeId: challenge.id,
    clue: challenge.clue,
    difficulty: challenge.difficulty,
    hint1: challenge.hint1,
    timeLimit: config.timeLimit,
    passThreshold: config.passThreshold,
    hintState: await hintService.formatHintState(session, userId),
    wallet,
    rewards: DAILY_REWARDS,
  };
}

async function startChallenge(userId) {
  const challenge = await ensureTodayChallenge();
  const existing = await getUserAttempt(userId, challenge.id);

  if (existing?.rewardClaimed) {
    const err = new Error('Daily challenge already completed today');
    err.status = 400;
    throw err;
  }

  const session = await prisma.gameSession.create({
    data: {
      userId,
      dailyChallengeId: challenge.id,
      word: challenge.word,
      result: 'PENDING',
    },
  });

  await prisma.hintUsage.create({
    data: { userId, sessionId: session.id, hintType: 'FREE_HINT', cost: 0 },
  });

  await prisma.userDailyChallenge.upsert({
    where: { userId_dailyChallengeId: { userId, dailyChallengeId: challenge.id } },
    create: {
      userId,
      dailyChallengeId: challenge.id,
      sessionId: session.id,
    },
    update: { sessionId: session.id },
  });

  const sessionWithHints = await prisma.gameSession.findUnique({
    where: { id: session.id },
    include: { dailyChallenge: true, hintUsages: true },
  });

  const wallet = await economyService.getWallet(userId);
  return formatDailySession(challenge, sessionWithHints, wallet, userId);
}

async function completeChallenge(userId, { sessionId, drawing, timeRemaining }) {
  const session = await prisma.gameSession.findFirst({
    where: { id: sessionId, userId, result: 'PENDING', dailyChallengeId: { not: null } },
    include: { dailyChallenge: true, hintUsages: true },
  });

  if (!session) {
    const err = new Error('Daily session not found or already completed');
    err.status = 404;
    throw err;
  }

  const challenge = session.dailyChallenge;
  const config = getDifficultyConfig(challenge.difficulty);
  const timeLimit = config.timeLimit;
  const timeTaken = Math.max(0, timeLimit - (timeRemaining ?? 0));
  const paidHintsUsed = hintService.countPaidHints(session.hintUsages);
  const { total: hintPenalty } = hintService.calculateHintPenalties(session.hintUsages);

  const evalResult = await recognitionService.evaluateSubmission({
    userId,
    image: drawing,
    expectedWord: session.word,
    difficulty: challenge.difficulty,
    sessionId,
    timeTaken,
    timeLimit,
    hintsUsed: paidHintsUsed,
  });

  const { prediction, confidence, passed, topPredictions, score, feedback, matchedBy, scoreBreakdown } =
    evalResult;

  await performanceService.recordGameResult(userId, {
    passed,
    confidence,
    timeTaken,
    hintsUsed: paidHintsUsed,
    difficulty: challenge.difficulty,
  });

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

  let streakUpdate = null;
  let canClaim = false;

  if (passed) {
    const attempt = await prisma.userDailyChallenge.findUnique({
      where: {
        userId_dailyChallengeId: { userId, dailyChallengeId: challenge.id },
      },
    });

    if (!attempt?.completed) {
      await prisma.userDailyChallenge.update({
        where: { id: attempt.id },
        data: { completed: true, score, completedAt: new Date() },
      });
      streakUpdate = await streakService.updateStreakOnCompletion(userId);
      canClaim = true;
    } else {
      canClaim = !attempt.rewardClaimed;
    }
  }

  const streak = await streakService.getStreakInfo(userId);

  let newlyUnlockedAchievements = [];
  if (passed) {
    const achievementService = require('./achievementService');
    newlyUnlockedAchievements = await achievementService.evaluateAchievements(userId);
  }

  await invalidateTodayCache(userId);

  return {
    prediction,
    confidence,
    passed,
    matchedBy,
    correctWord: session.word,
    aiFeedback: feedback,
    score,
    scoreBreakdown,
    hintPenalty,
    coinsSpent: session.coinsSpent,
    diamondsSpent: session.diamondsSpent,
    scoreBreakdown: {
      baseScore,
      hintPenalties: hintPenalty,
      coinsSpent: session.coinsSpent,
      diamondsSpent: session.diamondsSpent,
      finalScore: score,
    },
    canClaim,
    alreadyCompleted: passed && !canClaim,
    streak,
    streakUpdate,
    newMilestones: streakUpdate?.newMilestones ?? [],
    drawingReceived: Boolean(drawing),
    topPredictions,
    rewards: DAILY_REWARDS,
    newlyUnlockedAchievements,
  };
}

async function claimReward(userId) {
  const challenge = await ensureTodayChallenge();
  const attempt = await getUserAttempt(userId, challenge.id);

  if (!attempt?.completed) {
    const err = new Error('Daily challenge not completed yet');
    err.status = 400;
    throw err;
  }
  if (attempt.rewardClaimed) {
    const err = new Error('Reward already claimed today');
    err.status = 400;
    throw err;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const newXp = user.xp + DAILY_REWARDS.xp;
  const newCoins = user.coins + DAILY_REWARDS.coins;
  const newDiamonds = user.diamonds + DAILY_REWARDS.diamonds;
  const levelInfo = calculatePlayerLevel(newXp);

  await prisma.$transaction(async (tx) => {
    await tx.userDailyChallenge.update({
      where: { id: attempt.id },
      data: { rewardClaimed: true },
    });
    await tx.rewardTransaction.createMany({
      data: [
        {
          userId,
          rewardType: 'XP',
          amount: DAILY_REWARDS.xp,
          source: 'DAILY_CHALLENGE',
          referenceId: challenge.id,
          description: 'Daily challenge reward',
        },
        {
          userId,
          rewardType: 'COINS',
          amount: DAILY_REWARDS.coins,
          source: 'DAILY_CHALLENGE',
          referenceId: challenge.id,
          description: 'Daily challenge reward',
        },
        {
          userId,
          rewardType: 'DIAMONDS',
          amount: DAILY_REWARDS.diamonds,
          source: 'DAILY_CHALLENGE',
          referenceId: challenge.id,
          description: 'Daily challenge reward',
        },
      ],
    });
    await tx.user.update({
      where: { id: userId },
      data: {
        xp: newXp,
        coins: newCoins,
        diamonds: newDiamonds,
        playerLevel: levelInfo.level,
        level: levelInfo.level,
      },
    });
  });

  const streak = await streakService.getStreakInfo(userId);
  const levelUp =
    levelInfo.level > calculatePlayerLevel(user.xp).level
      ? { from: calculatePlayerLevel(user.xp).level, to: levelInfo.level, ...levelInfo }
      : null;

  const activityService = require('./activityService');
  await activityService.logActivity(
    userId,
    'DAILY_COMPLETE',
    `${user.username} completed Daily Challenge`
  );

  require('./leaderboardService').updateUserRanks(userId).catch(() => {});

  await invalidateTodayCache(userId);

  return {
    rewards: DAILY_REWARDS,
    wallet: { xp: newXp, coins: newCoins, diamonds: newDiamonds, playerLevel: levelInfo.level, ...levelInfo },
    levelUp,
    streak,
  };
}

async function getHistory(userId, limit = 30) {
  const attempts = await prisma.userDailyChallenge.findMany({
    where: { userId },
    include: { dailyChallenge: true },
    orderBy: { createdAt: 'desc' },
    take: limit,
  });

  return attempts.map((a) => ({
    id: a.id,
    date: a.dailyChallenge.date,
    word: a.dailyChallenge.word,
    result: a.completed ? 'PASSED' : 'FAILED',
    score: a.score,
    rewardClaimed: a.rewardClaimed,
    completedAt: a.completedAt,
    rewards: a.rewardClaimed ? DAILY_REWARDS : null,
  }));
}

async function getDailyStats(userId) {
  const completed = await prisma.userDailyChallenge.count({
    where: { userId, completed: true },
  });
  const rewardsEarned = await prisma.userDailyChallenge.count({
    where: { userId, rewardClaimed: true },
  });
  const streak = await streakService.getStreakInfo(userId);
  return {
    totalDailyChallengesCompleted: completed,
    totalDailyRewardsEarned: rewardsEarned,
    currentStreak: streak.currentStreak,
    longestStreak: streak.longestStreak,
  };
}

module.exports = {
  pickChallengeForDate,
  ensureTodayChallenge,
  getTodayForUser,
  startChallenge,
  completeChallenge,
  claimReward,
  getHistory,
  getDailyStats,
};
