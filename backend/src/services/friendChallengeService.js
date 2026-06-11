const prisma = require('../utils/prisma');
const { getDifficultyConfig } = require('../constants/game');
const recognitionService = require('./recognitionService');
const performanceService = require('./performanceService');
const { CHALLENGE_REWARDS, CHALLENGE_EXPIRY_HOURS } = require('../constants/social');
const friendService = require('./friendService');
const hintService = require('./hintService');
const economyService = require('./economyService');
const activityService = require('./activityService');
const { calculatePlayerLevel } = require('../utils/playerLevel');

function generateChallengeCode() {
  const num = Math.floor(10000 + Math.random() * 90000);
  return `CHL-${num}`;
}

function compareResults(a, b) {
  if (a.score !== b.score) return b.score - a.score;
  if (a.accuracy !== b.accuracy) return b.accuracy - a.accuracy;
  return a.timeTaken - b.timeTaken;
}

function pickWinner(resultA, resultB, userAId, userBId) {
  const cmp = compareResults(
    { score: resultA.score, accuracy: resultA.accuracy, timeTaken: resultA.timeTaken },
    { score: resultB.score, accuracy: resultB.accuracy, timeTaken: resultB.timeTaken }
  );
  if (cmp > 0) return userBId;
  if (cmp < 0) return userAId;
  return null;
}

async function pickLevel(levelId) {
  if (levelId) {
    const level = await prisma.level.findUnique({ where: { id: levelId } });
    if (!level) {
      const err = new Error('Level not found');
      err.status = 404;
      throw err;
    }
    return level;
  }
  const levels = await prisma.level.findMany({ where: { isLocked: false }, take: 50 });
  if (!levels.length) {
    const err = new Error('No levels available');
    err.status = 400;
    throw err;
  }
  return levels[Math.floor(Math.random() * levels.length)];
}

async function createChallenge(creatorId, { opponentId, levelId }) {
  if (creatorId === opponentId) {
    const err = new Error('Cannot challenge yourself');
    err.status = 400;
    throw err;
  }
  if (!(await friendService.areFriends(creatorId, opponentId))) {
    const err = new Error('You can only challenge friends');
    err.status = 400;
    throw err;
  }

  const active = await prisma.friendChallenge.findFirst({
    where: {
      status: { in: ['PENDING', 'ACTIVE'] },
      OR: [
        { creatorId, opponentId },
        { creatorId: opponentId, opponentId: creatorId },
      ],
    },
  });
  if (active) {
    const err = new Error('An active challenge already exists with this friend');
    err.status = 400;
    throw err;
  }

  const level = await pickLevel(levelId);
  let code = generateChallengeCode();
  let attempts = 0;
  while (attempts < 5) {
    const exists = await prisma.friendChallenge.findUnique({ where: { challengeCode: code } });
    if (!exists) break;
    code = generateChallengeCode();
    attempts++;
  }

  const challenge = await prisma.friendChallenge.create({
    data: {
      challengeCode: code,
      creatorId,
      opponentId,
      levelId: level.id,
      challengeWord: level.word,
      challengeClue: level.clue,
      hint1: level.hint1,
      hint2: level.hint2,
      hint3: level.hint3,
      difficulty: level.difficulty,
    },
    include: {
      creator: { select: { id: true, username: true, avatar: true } },
      opponent: { select: { id: true, username: true, avatar: true } },
    },
  });

  return {
    id: challenge.id,
    challengeCode: challenge.challengeCode,
    status: challenge.status,
    opponent: friendService.formatPublicUser(challenge.opponent),
    level: { id: level.id, name: level.name, difficulty: level.difficulty },
    createdAt: challenge.createdAt,
  };
}

async function acceptChallenge(userId, challengeId) {
  const challenge = await prisma.friendChallenge.findFirst({
    where: { id: challengeId, opponentId: userId, status: 'PENDING' },
    include: { creator: { select: { username: true } } },
  });
  if (!challenge) {
    const err = new Error('Challenge invitation not found');
    err.status = 404;
    throw err;
  }

  await prisma.friendChallenge.update({
    where: { id: challengeId },
    data: { status: 'ACTIVE' },
  });

  return {
    message: 'Challenge accepted',
    challengeCode: challenge.challengeCode,
    from: challenge.creator.username,
  };
}

async function declineChallenge(userId, challengeId) {
  const challenge = await prisma.friendChallenge.findFirst({
    where: { id: challengeId, opponentId: userId, status: 'PENDING' },
  });
  if (!challenge) {
    const err = new Error('Challenge invitation not found');
    err.status = 404;
    throw err;
  }

  await prisma.friendChallenge.update({
    where: { id: challengeId },
    data: { status: 'EXPIRED' },
  });
  return { message: 'Challenge declined' };
}

async function getChallenge(userId, challengeId) {
  const challenge = await prisma.friendChallenge.findFirst({
    where: {
      id: challengeId,
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
    include: {
      creator: { select: { id: true, username: true, avatar: true, playerLevel: true, updatedAt: true } },
      opponent: { select: { id: true, username: true, avatar: true, playerLevel: true, updatedAt: true } },
      results: true,
      level: { select: { id: true, name: true, levelNumber: true } },
    },
  });
  if (!challenge) {
    const err = new Error('Challenge not found');
    err.status = 404;
    throw err;
  }

  const opponent =
    challenge.creatorId === userId ? challenge.opponent : challenge.creator;
  const myResult = challenge.results.find((r) => r.userId === userId);
  const theirResult = challenge.results.find((r) => r.userId !== userId);

  return {
    id: challenge.id,
    challengeCode: challenge.challengeCode,
    status: challenge.status,
    difficulty: challenge.difficulty,
    clue: challenge.challengeClue,
    hint1: challenge.hint1,
    level: challenge.level,
    opponent: friendService.formatPublicUser(opponent),
    winnerId: challenge.winnerId,
    youWon: challenge.winnerId === userId,
    myResult: myResult || null,
    opponentResult: theirResult || null,
    canPlay: challenge.status === 'ACTIVE' && !myResult,
    createdAt: challenge.createdAt,
    completedAt: challenge.completedAt,
  };
}

async function startChallengePlay(userId, challengeId) {
  const challenge = await prisma.friendChallenge.findFirst({
    where: {
      id: challengeId,
      status: 'ACTIVE',
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
  });
  if (!challenge) {
    const err = new Error('Challenge not active');
    err.status = 400;
    throw err;
  }

  const existing = await prisma.friendChallengeResult.findUnique({
    where: { challengeId_userId: { challengeId, userId } },
  });
  if (existing) {
    const err = new Error('You already completed this challenge');
    err.status = 400;
    throw err;
  }

  const session = await prisma.gameSession.create({
    data: {
      userId,
      friendChallengeId: challengeId,
      levelId: challenge.levelId,
      word: challenge.challengeWord,
      result: 'PENDING',
    },
  });

  await prisma.hintUsage.create({
    data: {
      userId,
      sessionId: session.id,
      levelId: challenge.levelId,
      hintType: 'FREE_HINT',
      cost: 0,
    },
  });

  const sessionWithHints = await prisma.gameSession.findUnique({
    where: { id: session.id },
    include: { hintUsages: true },
  });

  const config = getDifficultyConfig(challenge.difficulty);
  const wallet = await economyService.getWallet(userId);

  return {
    sessionId: session.id,
    mode: 'friend_challenge',
    challengeId: challenge.id,
    challengeCode: challenge.challengeCode,
    clue: challenge.challengeClue,
    difficulty: challenge.difficulty,
    hint1: challenge.hint1,
    timeLimit: config.timeLimit,
    passThreshold: config.passThreshold,
    hintState: await hintService.formatHintState(sessionWithHints, userId),
    wallet,
  };
}

async function applyUserRewards(tx, userId, rewards, challengeId) {
  const existing = await tx.rewardTransaction.findFirst({
    where: { userId, source: 'FRIEND_CHALLENGE', referenceId: challengeId },
  });
  if (existing) return;

  if (rewards.coins > 0) {
    await tx.rewardTransaction.create({
      data: {
        userId,
        rewardType: 'COINS',
        amount: rewards.coins,
        source: 'FRIEND_CHALLENGE',
        referenceId: challengeId,
        description: 'Friend challenge reward',
      },
    });
  }
  if (rewards.xp > 0) {
    await tx.rewardTransaction.create({
      data: {
        userId,
        rewardType: 'XP',
        amount: rewards.xp,
        source: 'FRIEND_CHALLENGE',
        referenceId: challengeId,
        description: 'Friend challenge reward',
      },
    });
  }
  const user = await tx.user.findUnique({ where: { id: userId } });
  const newXp = user.xp + rewards.xp;
  const newCoins = user.coins + rewards.coins;
  const levelInfo = calculatePlayerLevel(newXp);
  await tx.user.update({
    where: { id: userId },
    data: {
      xp: newXp,
      coins: newCoins,
      playerLevel: levelInfo.level,
      level: levelInfo.level,
    },
  });
}

async function distributeChallengeRewards(challengeId, winnerId, loserId) {
  await prisma.$transaction(async (tx) => {
    if (winnerId) {
      await applyUserRewards(tx, winnerId, CHALLENGE_REWARDS.winner, challengeId);
      if (loserId) {
        await applyUserRewards(tx, loserId, CHALLENGE_REWARDS.loser, challengeId);
      }
    } else if (loserId) {
      await applyUserRewards(tx, loserId, CHALLENGE_REWARDS.loser, challengeId);
    }
  });

  if (winnerId) {
    const winner = await prisma.user.findUnique({ where: { id: winnerId } });
    if (winner) {
      await activityService.logActivity(
        winnerId,
        'CHALLENGE_WON',
        `${winner.username} won a friend challenge`
      );
    }
  }
}

async function submitChallengeResult(userId, { challengeId, sessionId, drawing, timeRemaining }) {
  const challenge = await prisma.friendChallenge.findFirst({
    where: {
      id: challengeId,
      status: 'ACTIVE',
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
  });
  if (!challenge) {
    const err = new Error('Challenge not found or not active');
    err.status = 404;
    throw err;
  }

  const session = await prisma.gameSession.findFirst({
    where: {
      id: sessionId,
      userId,
      friendChallengeId: challengeId,
      result: 'PENDING',
    },
    include: { hintUsages: true },
  });
  if (!session) {
    const err = new Error('Session not found');
    err.status = 404;
    throw err;
  }

  const config = getDifficultyConfig(challenge.difficulty);
  const timeTaken = Math.max(0, config.timeLimit - (timeRemaining ?? 0));
  const paidHintsUsed = hintService.countPaidHints(session.hintUsages);
  const { total: hintPenalty } = hintService.calculateHintPenalties(session.hintUsages);
  const evalResult = await recognitionService.evaluateSubmission({
    userId,
    image: drawing,
    expectedWord: session.word,
    difficulty: challenge.difficulty,
    sessionId,
    timeTaken,
    timeLimit: config.timeLimit,
    hintsUsed: paidHintsUsed,
  });

  const { prediction, confidence, passed, topPredictions, score, matchedBy } = evalResult;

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

  await prisma.friendChallengeResult.create({
    data: {
      challengeId,
      userId,
      score,
      accuracy: confidence,
      timeTaken,
      hintsUsed: paidHintsUsed,
    },
  });

  const allResults = await prisma.friendChallengeResult.findMany({
    where: { challengeId },
    include: { user: { select: { id: true, username: true } } },
  });

  let challengeComplete = null;
  if (allResults.length >= 2) {
    const [r1, r2] = allResults;
    const winnerId = pickWinner(r1, r2, r1.userId, r2.userId);

    await prisma.friendChallenge.update({
      where: { id: challengeId },
      data: { status: 'COMPLETED', winnerId, completedAt: new Date() },
    });

    const loserId = winnerId ? (winnerId === r1.userId ? r2.userId : r1.userId) : null;
    if (winnerId) {
      await distributeChallengeRewards(challengeId, winnerId, loserId);
    } else {
      await distributeChallengeRewards(challengeId, null, r1.userId);
      await distributeChallengeRewards(challengeId, null, r2.userId);
    }

    const opponentResult = allResults.find((r) => r.userId !== userId);
    challengeComplete = {
      winnerId,
      youWon: winnerId === userId,
      tie: !winnerId,
      myScore: score,
      opponentScore: opponentResult?.score ?? 0,
      rewards: winnerId === userId ? CHALLENGE_REWARDS.winner : CHALLENGE_REWARDS.loser,
      opponent: opponentResult?.user?.username,
    };
  }

  const wallet = await economyService.getWallet(userId);

  if (challengeComplete) {
    require('./leaderboardService').updateUserRanks(userId).catch(() => {});
  }

  return {
    passed,
    prediction,
    matchedBy,
    score,
    accuracy: confidence,
    topPredictions,
    timeTaken,
    hintsUsed: paidHintsUsed,
    drawingReceived: Boolean(drawing),
    waitingForOpponent: allResults.length < 2,
    challengeComplete,
    wallet,
  };
}

async function getActiveChallenges(userId) {
  const challenges = await prisma.friendChallenge.findMany({
    where: {
      status: 'ACTIVE',
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
    include: {
      creator: { select: { id: true, username: true, avatar: true } },
      opponent: { select: { id: true, username: true, avatar: true } },
      results: { where: { userId } },
    },
    orderBy: { createdAt: 'desc' },
  });

  return challenges
    .filter((c) => !c.results.length)
    .map((c) => ({
      id: c.id,
      challengeCode: c.challengeCode,
      opponent: friendService.formatPublicUser(
        c.creatorId === userId ? c.opponent : c.creator
      ),
      createdAt: c.createdAt,
    }));
}

async function getChallengeHistory(userId, limit = 30) {
  const challenges = await prisma.friendChallenge.findMany({
    where: {
      status: 'COMPLETED',
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
    orderBy: { completedAt: 'desc' },
    take: limit,
    include: {
      creator: { select: { id: true, username: true } },
      opponent: { select: { id: true, username: true } },
      results: { where: { userId } },
    },
  });

  return challenges.map((c) => {
    const opponent = c.creatorId === userId ? c.opponent : c.creator;
    const myResult = c.results[0];
    const won = c.winnerId === userId;
    const lost = c.winnerId && c.winnerId !== userId;
    return {
      id: c.id,
      challengeCode: c.challengeCode,
      opponent: opponent.username,
      opponentId: opponent.id,
      result: won ? 'Won' : lost ? 'Lost' : 'Tie',
      score: myResult?.score ?? 0,
      date: c.completedAt,
    };
  });
}

async function expireStaleChallenges() {
  const cutoff = new Date(Date.now() - CHALLENGE_EXPIRY_HOURS * 60 * 60 * 1000);
  await prisma.friendChallenge.updateMany({
    where: {
      status: { in: ['PENDING', 'ACTIVE'] },
      createdAt: { lt: cutoff },
    },
    data: { status: 'EXPIRED' },
  });
}

module.exports = {
  createChallenge,
  acceptChallenge,
  declineChallenge,
  getChallenge,
  startChallengePlay,
  submitChallengeResult,
  getActiveChallenges,
  getChallengeHistory,
  expireStaleChallenges,
  compareResults,
  pickWinner,
};
