const prisma = require('../utils/prisma');
const { WORLD_THEMES } = require('../constants/progression');
const progressService = require('./progressService');

async function getWorldsForUser(userId) {
  await progressService.ensureUserProgress(userId);
  const worlds = await prisma.world.findMany({ orderBy: { order: 'asc' } });
  const result = [];

  for (const world of worlds) {
    const unlocked = await progressService.isWorldUnlocked(userId, world.order);
    const progress = await progressService.getWorldProgress(userId, world.id);
    const completed = progress?.completedLevels ?? 0;
    const theme = WORLD_THEMES[world.order] || WORLD_THEMES[1];

    result.push({
      id: world.id,
      order: world.order,
      name: world.name,
      description: world.description,
      theme: world.theme,
      emoji: theme.emoji,
      gradient: theme.gradient,
      art: theme.art,
      unlocked,
      completedLevels: completed,
      totalLevels: progressService.LEVELS_PER_WORLD,
      progressPercent: Math.round((completed / progressService.LEVELS_PER_WORLD) * 100),
      isComplete: completed >= progressService.LEVELS_PER_WORLD,
    });
  }

  return result;
}

async function getWorldDetail(userId, worldId) {
  const world = await prisma.world.findFirst({
    where: { OR: [{ id: worldId }, { order: parseInt(worldId, 10) || -1 }] },
  });
  if (!world) {
    const err = new Error('World not found');
    err.status = 404;
    throw err;
  }

  const unlocked = await progressService.isWorldUnlocked(userId, world.order);
  const progress = await progressService.getWorldProgress(userId, world.id);
  const levels = await progressService.getLevelStates(userId, world.id);
  const theme = WORLD_THEMES[world.order] || WORLD_THEMES[1];

  const completions = await prisma.levelCompletion.findMany({
    where: { userId, level: { worldId: world.id }, result: 'PASSED' },
    select: { score: true, confidence: true },
  });

  const avgScore =
    completions.length > 0
      ? Math.round(completions.reduce((s, c) => s + c.score, 0) / completions.length)
      : 0;
  const bestAccuracy =
    completions.length > 0
      ? Math.max(...completions.map((c) => c.confidence))
      : 0;

  return {
    id: world.id,
    order: world.order,
    name: world.name,
    description: world.description,
    theme: world.theme,
    emoji: theme.emoji,
    gradient: theme.gradient,
    art: theme.art,
    unlocked,
    completedLevels: progress?.completedLevels ?? 0,
    totalLevels: progressService.LEVELS_PER_WORLD,
    progressPercent: Math.round(((progress?.completedLevels ?? 0) / progressService.LEVELS_PER_WORLD) * 100),
    isComplete: (progress?.completedLevels ?? 0) >= progressService.LEVELS_PER_WORLD,
    unlockThreshold: progressService.WORLD_UNLOCK_MIN,
    levels,
    stats: { avgScore, bestAccuracy },
  };
}

module.exports = { getWorldsForUser, getWorldDetail };
