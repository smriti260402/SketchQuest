const prisma = require('../utils/prisma');
const economyService = require('./economyService');
const performanceService = require('./performanceService');
const {
  HINT_COSTS,
  HINT_PENALTIES,
  MAX_LETTER_REVEALS,
} = require('../constants/hints');

function parseRevealedLetters(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function buildLetterMask(word, revealedLetters) {
  const upper = word.toUpperCase();
  const revealed = new Set(revealedLetters.map((r) => r.position));
  return upper
    .split('')
    .map((ch, i) => (revealed.has(i) ? ch : '_'))
    .join(' ');
}

function pickRandomLetter(word, revealedLetters) {
  const upper = word.toUpperCase();
  const revealedPositions = new Set(revealedLetters.map((r) => r.position));
  const available = [];
  for (let i = 0; i < upper.length; i++) {
    if (!revealedPositions.has(i)) available.push(i);
  }
  if (!available.length) return null;
  const position = available[Math.floor(Math.random() * available.length)];
  return { position, letter: upper[position] };
}

function getHintSource(session) {
  return session.aiChallenge || session.dailyChallenge || session.level;
}

async function getPendingSession(userId, sessionId) {
  const session = await prisma.gameSession.findFirst({
    where: { id: sessionId, userId, result: 'PENDING' },
    include: { level: true, dailyChallenge: true, aiChallenge: true, hintUsages: true },
  });
  if (!session) {
    const err = new Error('Session not found or already completed');
    err.status = 404;
    throw err;
  }
  return session;
}

function getUnlockedHints(hintUsages) {
  const types = new Set(hintUsages.map((h) => h.hintType));
  types.add('FREE_HINT');
  return [...types];
}

function personalizeHint1(hint1, strategy) {
  if (!hint1) return '';
  if (strategy === 'COIN_HINT_1') {
    return `${hint1} (Bonus: focus on the single most recognizable feature first.)`;
  }
  return hint1;
}

async function formatHintState(session, userId) {
  const source = getHintSource(session);
  const revealedLetters = parseRevealedLetters(session.revealedLetters);
  const unlocked = getUnlockedHints(session.hintUsages);
  const letterRevealCount = session.hintUsages.filter((h) => h.hintType === 'LETTER_REVEAL').length;

  let hintStrategy = null;
  if (userId) {
    const perf = await prisma.playerPerformance.findUnique({
      where: { userId },
      select: { mostUsedHintType: true },
    });
    hintStrategy = perf?.mostUsedHintType;
  }

  return {
    unlockedHints: unlocked,
    hint1: personalizeHint1(source?.hint1 ?? '', hintStrategy),
    hintPersonalization: hintStrategy ? 'stronger_hint1' : 'default',
    hint2: unlocked.includes('COIN_HINT_1') ? source?.hint2 : null,
    hint3: unlocked.includes('COIN_HINT_2') ? source?.hint3 : null,
    wordLength: session.word.length,
    letterMask: buildLetterMask(session.word, revealedLetters),
    revealedLetters,
    letterRevealCount,
    maxLetterReveals: MAX_LETTER_REVEALS,
    coinsSpent: session.coinsSpent,
    diamondsSpent: session.diamondsSpent,
    hintCount: session.hintCount,
    costs: {
      COIN_HINT_1: HINT_COSTS.COIN_HINT_1,
      COIN_HINT_2: HINT_COSTS.COIN_HINT_2,
      LETTER_REVEAL: HINT_COSTS.LETTER_REVEAL,
    },
    penalties: HINT_PENALTIES,
  };
}

async function purchaseHint(userId, sessionId, hintType) {
  if (!['COIN_HINT_1', 'COIN_HINT_2'].includes(hintType)) {
    const err = new Error('Invalid hint type for purchase');
    err.status = 400;
    throw err;
  }

  const session = await getPendingSession(userId, sessionId);
  const already = session.hintUsages.find((h) => h.hintType === hintType);
  if (already) {
    const err = new Error('Hint already unlocked');
    err.status = 400;
    throw err;
  }

  const cost = HINT_COSTS[hintType];
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (user.coins < cost) {
    const err = new Error('Not enough coins');
    err.status = 402;
    err.details = { current: user.coins, required: cost, currency: 'coins' };
    throw err;
  }

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { coins: user.coins - cost },
    });
    await tx.hintUsage.create({
      data: {
        userId,
        sessionId,
        levelId: session.levelId,
        hintType,
        cost,
      },
    });
    await tx.gameSession.update({
      where: { id: sessionId },
      data: {
        coinsSpent: session.coinsSpent + cost,
        hintCount: session.hintCount + 1,
        hintsUsed: session.hintsUsed + 1,
      },
    });
  });

  await performanceService.updateHintPreference(userId, hintType);
  const { logEvent } = require('./eventService');
  await logEvent('HINT_USED', userId, { hintType, sessionId });

  const updated = await getPendingSession(userId, sessionId);
  const wallet = await economyService.getWallet(userId);
  const source = getHintSource(updated);
  const hintText = hintType === 'COIN_HINT_1' ? source.hint2 : source.hint3;

  return {
    hintType,
    hintText,
    cost,
    currency: 'coins',
    hintState: await formatHintState(updated, userId),
    wallet,
  };
}

async function revealLetter(userId, sessionId) {
  const session = await getPendingSession(userId, sessionId);
  const revealedLetters = parseRevealedLetters(session.revealedLetters);
  const letterRevealCount = session.hintUsages.filter((h) => h.hintType === 'LETTER_REVEAL').length;

  if (letterRevealCount >= MAX_LETTER_REVEALS) {
    const err = new Error('Maximum letter reveals reached');
    err.status = 400;
    throw err;
  }

  const user = await prisma.user.findUnique({ where: { id: userId } });
  const cost = HINT_COSTS.LETTER_REVEAL;
  if (user.diamonds < cost) {
    const err = new Error('Not enough diamonds');
    err.status = 402;
    err.details = { current: user.diamonds, required: cost, currency: 'diamonds' };
    throw err;
  }

  const newReveal = pickRandomLetter(session.word, revealedLetters);
  if (!newReveal) {
    const err = new Error('All letters already revealed');
    err.status = 400;
    throw err;
  }

  const nextRevealed = [...revealedLetters, newReveal];

  await prisma.$transaction(async (tx) => {
    await tx.user.update({
      where: { id: userId },
      data: { diamonds: user.diamonds - cost },
    });
    await tx.hintUsage.create({
      data: {
        userId,
        sessionId,
        levelId: session.levelId,
        hintType: 'LETTER_REVEAL',
        cost,
      },
    });
    await tx.gameSession.update({
      where: { id: sessionId },
      data: {
        diamondsSpent: session.diamondsSpent + cost,
        hintCount: session.hintCount + 1,
        hintsUsed: session.hintsUsed + 1,
        revealedLetters: nextRevealed,
      },
    });
  });

  const updated = await getPendingSession(userId, sessionId);
  const wallet = await economyService.getWallet(userId);

  return {
    reveal: newReveal,
    cost,
    currency: 'diamonds',
    hintState: await formatHintState(updated, userId),
    wallet,
  };
}

function calculateHintPenalties(hintUsages) {
  let total = 0;
  const breakdown = [];
  for (const usage of hintUsages) {
    const penalty = HINT_PENALTIES[usage.hintType];
    if (penalty) {
      total += penalty;
      breakdown.push({ hintType: usage.hintType, penalty });
    }
  }
  return { total, breakdown };
}

function countPaidHints(hintUsages) {
  return hintUsages.filter((h) => h.hintType !== 'FREE_HINT').length;
}

async function getHintAnalytics(userId) {
  const usages = await prisma.hintUsage.findMany({ where: { userId } });

  const totals = {
    totalHintsPurchased: usages.filter((u) => u.hintType !== 'FREE_HINT').length,
    totalCoinsSpent: usages
      .filter((u) => u.hintType === 'COIN_HINT_1' || u.hintType === 'COIN_HINT_2')
      .reduce((s, u) => s + u.cost, 0),
    totalDiamondsSpent: usages
      .filter((u) => u.hintType === 'LETTER_REVEAL')
      .reduce((s, u) => s + u.cost, 0),
    totalLettersRevealed: usages.filter((u) => u.hintType === 'LETTER_REVEAL').length,
  };

  const typeCounts = {};
  for (const u of usages) {
    if (u.hintType === 'FREE_HINT') continue;
    typeCounts[u.hintType] = (typeCounts[u.hintType] || 0) + 1;
  }
  const mostUsedHint =
    Object.entries(typeCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const sessionsWithHints = await prisma.gameSession.count({
    where: { userId, hintCount: { gt: 0 } },
  });
  const completedSessions = await prisma.gameSession.count({
    where: { userId, result: { in: ['PASSED', 'FAILED'] } },
  });

  return {
    ...totals,
    mostUsedHint,
    averageHintsPerLevel:
      completedSessions > 0
        ? Math.round((sessionsWithHints / completedSessions) * 100) / 100
        : 0,
    hintsUsed: totals.totalHintsPurchased,
  };
}

module.exports = {
  formatHintState,
  purchaseHint,
  revealLetter,
  calculateHintPenalties,
  countPaidHints,
  buildLetterMask,
  getHintAnalytics,
  MAX_LETTER_REVEALS,
};
