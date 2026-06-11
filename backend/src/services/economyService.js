const prisma = require('../utils/prisma');
const { calculatePlayerLevel } = require('../utils/playerLevel');
const {
  XP_BY_DIFFICULTY,
  COINS_BY_DIFFICULTY,
  PERFORMANCE_BONUS_XP,
  NO_HINT_BONUS_XP,
  PERFECT_COIN_BONUS,
  FIRST_ATTEMPT_COIN_BONUS,
  PERFORMANCE_THRESHOLD,
  WORLD_COMPLETION,
  MILESTONE_DIAMONDS,
} = require('../constants/economy');

function calculateLevelRewards(difficulty, { confidence, hintsUsed, isFirstAttempt }) {
  const baseXp = XP_BY_DIFFICULTY[difficulty?.toLowerCase()] ?? XP_BY_DIFFICULTY.easy;
  const baseCoins = COINS_BY_DIFFICULTY[difficulty?.toLowerCase()] ?? COINS_BY_DIFFICULTY.easy;

  const bonuses = [];
  let bonusXp = 0;
  let bonusCoins = 0;

  if (confidence >= PERFORMANCE_THRESHOLD) {
    bonusXp += PERFORMANCE_BONUS_XP;
    bonuses.push({ type: 'XP', label: 'Performance Bonus', amount: PERFORMANCE_BONUS_XP });
  }
  if (hintsUsed === 0) {
    bonusXp += NO_HINT_BONUS_XP;
    bonuses.push({ type: 'XP', label: 'No Hint Bonus', amount: NO_HINT_BONUS_XP });
  }
  if (confidence >= PERFORMANCE_THRESHOLD) {
    bonusCoins += PERFECT_COIN_BONUS;
    bonuses.push({ type: 'COINS', label: 'Perfect Bonus', amount: PERFECT_COIN_BONUS });
  }
  if (isFirstAttempt) {
    bonusCoins += FIRST_ATTEMPT_COIN_BONUS;
    bonuses.push({ type: 'COINS', label: 'First Attempt', amount: FIRST_ATTEMPT_COIN_BONUS });
  }

  return {
    baseXp,
    baseCoins,
    bonusXp,
    bonusCoins,
    totalXp: baseXp + bonusXp,
    totalCoins: baseCoins + bonusCoins,
    bonuses,
  };
}

async function recordTransaction(tx, userId, { rewardType, amount, source, referenceId, description }) {
  if (amount <= 0) return;
  await tx.rewardTransaction.create({
    data: { userId, rewardType, amount, source, referenceId, description },
  });
}

async function applyRewards(userId, deltas, meta = {}) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const oldLevel = calculatePlayerLevel(user.xp).level;

  const newXp = user.xp + (deltas.xp ?? 0);
  const newCoins = user.coins + (deltas.coins ?? 0);
  const newDiamonds = user.diamonds + (deltas.diamonds ?? 0);
  const levelInfo = calculatePlayerLevel(newXp);

  await prisma.user.update({
    where: { id: userId },
    data: {
      xp: newXp,
      coins: newCoins,
      diamonds: newDiamonds,
      playerLevel: levelInfo.level,
      level: levelInfo.level,
    },
  });

  const leveledUp = levelInfo.level > oldLevel;

  return {
    wallet: {
      xp: newXp,
      coins: newCoins,
      diamonds: newDiamonds,
      playerLevel: levelInfo.level,
      ...levelInfo,
    },
    levelUp: leveledUp
      ? { from: oldLevel, to: levelInfo.level, ...levelInfo }
      : null,
  };
}

async function awardLevelCompletion(userId, level, outcome) {
  const { confidence, hintsUsed, isFirstAttempt, sessionId } = outcome;
  const rewards = calculateLevelRewards(level.difficulty, {
    confidence,
    hintsUsed,
    isFirstAttempt,
  });

  return prisma.$transaction(async (tx) => {
    await recordTransaction(tx, userId, {
      rewardType: 'XP',
      amount: rewards.baseXp,
      source: 'LEVEL_COMPLETION',
      referenceId: level.id,
      description: `Level ${level.levelNumber} completion`,
    });
    if (rewards.bonusXp > 0) {
      await recordTransaction(tx, userId, {
        rewardType: 'XP',
        amount: rewards.bonusXp,
        source: 'BONUS',
        referenceId: sessionId,
        description: 'Performance & hint bonuses',
      });
    }
    await recordTransaction(tx, userId, {
      rewardType: 'COINS',
      amount: rewards.baseCoins,
      source: 'LEVEL_COMPLETION',
      referenceId: level.id,
      description: `Level ${level.levelNumber} completion`,
    });
    if (rewards.bonusCoins > 0) {
      await recordTransaction(tx, userId, {
        rewardType: 'COINS',
        amount: rewards.bonusCoins,
        source: 'BONUS',
        referenceId: sessionId,
        description: 'Completion bonuses',
      });
    }

    const user = await tx.user.findUnique({ where: { id: userId } });
    const oldLevel = calculatePlayerLevel(user.xp).level;
    const newXp = user.xp + rewards.totalXp;
    const newCoins = user.coins + rewards.totalCoins;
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

    const milestoneRewards = await checkMilestones(tx, userId, oldLevel, levelInfo.level);

    return {
      rewards: {
        ...rewards,
        lines: [
          { type: 'XP', label: 'Level Complete', amount: rewards.baseXp },
          ...rewards.bonuses,
          { type: 'COINS', label: 'Coins Earned', amount: rewards.baseCoins },
        ],
      },
      levelUp: levelInfo.level > oldLevel ? { from: oldLevel, to: levelInfo.level, ...levelInfo } : null,
      milestoneRewards,
      wallet: {
        xp: newXp,
        coins: newCoins,
        diamonds: user.diamonds + (milestoneRewards?.diamonds ?? 0),
        playerLevel: levelInfo.level,
        ...levelInfo,
      },
    };
  });
}

async function checkMilestones(tx, userId, oldLevel, newLevel) {
  let totalDiamonds = 0;
  const milestones = [];

  for (const [threshold, diamonds] of Object.entries(MILESTONE_DIAMONDS)) {
    const t = parseInt(threshold, 10);
    if (oldLevel < t && newLevel >= t) {
      const existing = await tx.rewardTransaction.findFirst({
        where: {
          userId,
          source: 'MILESTONE',
          description: `Reached Level ${t}`,
        },
      });
      if (!existing) {
        await recordTransaction(tx, userId, {
          rewardType: 'DIAMONDS',
          amount: diamonds,
          source: 'MILESTONE',
          referenceId: String(t),
          description: `Reached Level ${t}`,
        });
        totalDiamonds += diamonds;
        milestones.push({ level: t, diamonds });
      }
    }
  }

  if (totalDiamonds > 0) {
    const user = await tx.user.findUnique({ where: { id: userId } });
    await tx.user.update({
      where: { id: userId },
      data: { diamonds: user.diamonds + totalDiamonds },
    });
  }

  return milestones.length ? { diamonds: totalDiamonds, milestones } : null;
}

async function awardWorldCompletion(userId, worldOrder, worldId) {
  const diamonds = WORLD_COMPLETION.diamonds[worldOrder - 1] ?? 5;

  const existing = await prisma.rewardTransaction.findFirst({
    where: {
      userId,
      source: 'WORLD_COMPLETION',
      referenceId: worldId,
    },
  });
  if (existing) return null;

  return prisma.$transaction(async (tx) => {
    await recordTransaction(tx, userId, {
      rewardType: 'XP',
      amount: WORLD_COMPLETION.xp,
      source: 'WORLD_COMPLETION',
      referenceId: worldId,
      description: `World ${worldOrder} complete`,
    });
    await recordTransaction(tx, userId, {
      rewardType: 'COINS',
      amount: WORLD_COMPLETION.coins,
      source: 'WORLD_COMPLETION',
      referenceId: worldId,
      description: `World ${worldOrder} complete`,
    });
    await recordTransaction(tx, userId, {
      rewardType: 'DIAMONDS',
      amount: diamonds,
      source: 'WORLD_COMPLETION',
      referenceId: worldId,
      description: `World ${worldOrder} complete`,
    });

    const user = await tx.user.findUnique({ where: { id: userId } });
    const oldLevel = calculatePlayerLevel(user.xp).level;
    const newXp = user.xp + WORLD_COMPLETION.xp;
    const newCoins = user.coins + WORLD_COMPLETION.coins;
    const newDiamonds = user.diamonds + diamonds;
    const levelInfo = calculatePlayerLevel(newXp);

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

    const milestoneRewards = await checkMilestones(tx, userId, oldLevel, levelInfo.level);

    return {
      xp: WORLD_COMPLETION.xp,
      coins: WORLD_COMPLETION.coins,
      diamonds,
      levelUp: levelInfo.level > oldLevel ? { from: oldLevel, to: levelInfo.level, ...levelInfo } : null,
      milestoneRewards,
      wallet: { xp: newXp, coins: newCoins, diamonds: newDiamonds, playerLevel: levelInfo.level, ...levelInfo },
    };
  });
}

async function getWallet(userId) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  if (!user) return null;
  const levelInfo = calculatePlayerLevel(user.xp);
  return {
    xp: user.xp,
    coins: user.coins,
    diamonds: user.diamonds,
    playerLevel: user.playerLevel,
    ...levelInfo,
  };
}

async function getTransactions(userId, { page = 1, pageSize = 20, limit } = {}) {
  const take = pageSize || limit || 20;
  const skip = (page - 1) * take;

  const [transactions, total] = await Promise.all([
    prisma.rewardTransaction.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      skip,
      take,
    }),
    prisma.rewardTransaction.count({ where: { userId } }),
  ]);

  return {
    transactions: transactions.map((t) => ({
      id: t.id,
      rewardType: t.rewardType,
      amount: t.amount,
      source: t.source,
      description: t.description || formatSourceLabel(t.source),
      createdAt: t.createdAt,
    })),
    total,
    page,
    pageSize: take,
  };
}

function formatSourceLabel(source) {
  const labels = {
    LEVEL_COMPLETION: 'Level Completion',
    WORLD_COMPLETION: 'World Completion',
    MILESTONE: 'Milestone',
    BONUS: 'Bonus',
    DAILY_CHALLENGE: 'Daily Challenge',
    STREAK_MILESTONE: 'Streak Milestone',
    ACHIEVEMENT: 'Achievement Reward',
    FRIEND_CHALLENGE: 'Friend Challenge',
  };
  return labels[source] || source;
}

module.exports = {
  calculateLevelRewards,
  awardLevelCompletion,
  awardWorldCompletion,
  getWallet,
  getTransactions,
};
