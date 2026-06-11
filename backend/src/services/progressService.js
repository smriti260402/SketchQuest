const prisma = require('../utils/prisma');
const {
  LEVELS_PER_WORLD,
  WORLD_UNLOCK_MIN,
  isPerfectScore,
} = require('../constants/progression');

async function ensureUserProgress(userId) {
  const world1 = await prisma.world.findFirst({ where: { order: 1 } });
  if (!world1) return;

  const firstLevel = await prisma.level.findFirst({
    where: { worldId: world1.id },
    orderBy: { levelNumber: 'asc' },
  });
  const startLevel = firstLevel?.levelNumber ?? 1;

  await prisma.userProgress.upsert({
    where: { userId_worldId: { userId, worldId: world1.id } },
    create: {
      userId,
      worldId: world1.id,
      currentLevel: startLevel,
      highestLevelUnlocked: startLevel,
      completedLevels: 0,
    },
    update: {},
  });
}

async function isWorldUnlocked(userId, worldOrder) {
  if (worldOrder === 1) return true;

  const prevWorld = await prisma.world.findFirst({ where: { order: worldOrder - 1 } });
  if (!prevWorld) return false;

  const prevProgress = await prisma.userProgress.findUnique({
    where: { userId_worldId: { userId, worldId: prevWorld.id } },
  });

  return (prevProgress?.completedLevels ?? 0) >= WORLD_UNLOCK_MIN;
}

async function getWorldProgress(userId, worldId) {
  return prisma.userProgress.findUnique({
    where: { userId_worldId: { userId, worldId } },
  });
}

async function unlockWorldProgress(userId, worldId) {
  const world = await prisma.world.findUnique({ where: { id: worldId } });
  if (!world) return;

  const firstLevel = await prisma.level.findFirst({
    where: { worldId },
    orderBy: { levelNumber: 'asc' },
  });
  const startLevel = firstLevel?.levelNumber ?? (world.order - 1) * LEVELS_PER_WORLD + 1;

  await prisma.userProgress.upsert({
    where: { userId_worldId: { userId, worldId } },
    create: {
      userId,
      worldId,
      currentLevel: startLevel,
      highestLevelUnlocked: startLevel,
      completedLevels: 0,
    },
    update: {},
  });
}

async function recordLevelCompletion(userId, level, outcome) {
  const { passed, score, confidence, timeTaken, hintsUsed } = outcome;
  if (!passed) return { worldUnlocked: false, worldCompleted: false };

  const perfect = isPerfectScore({ score, hintsUsed, confidence });
  const existing = await prisma.levelCompletion.findUnique({
    where: { userId_levelId: { userId, levelId: level.id } },
  });

  await prisma.levelCompletion.upsert({
    where: { userId_levelId: { userId, levelId: level.id } },
    create: {
      userId,
      levelId: level.id,
      score,
      confidence,
      timeTaken,
      hintsUsed,
      isPerfect: perfect,
      result: 'PASSED',
    },
    update: {
      score: Math.max(score, existing?.score ?? 0),
      confidence: Math.max(confidence, existing?.confidence ?? 0),
      timeTaken,
      hintsUsed,
      isPerfect: perfect || (existing?.isPerfect ?? false),
      completedAt: new Date(),
    },
  });

  let progress = await getWorldProgress(userId, level.worldId);
  if (!progress) {
    await unlockWorldProgress(userId, level.worldId);
    progress = await getWorldProgress(userId, level.worldId);
  }

  const completionsInWorld = await prisma.levelCompletion.count({
    where: {
      userId,
      level: { worldId: level.worldId },
      result: 'PASSED',
    },
  });

  const nextGlobal = level.levelNumber + 1;
  const newHighest = Math.max(progress.highestLevelUnlocked, nextGlobal);
  const newCurrent = nextGlobal;

  await prisma.userProgress.update({
    where: { id: progress.id },
    data: {
      completedLevels: completionsInWorld,
      highestLevelUnlocked: newHighest,
      currentLevel: newCurrent,
    },
  });

  const world = await prisma.world.findUnique({ where: { id: level.worldId } });
  let worldUnlocked = false;
  let worldCompleted = completionsInWorld >= LEVELS_PER_WORLD;

  if (completionsInWorld >= WORLD_UNLOCK_MIN) {
    const nextWorld = await prisma.world.findFirst({ where: { order: world.order + 1 } });
    if (nextWorld) {
      const exists = await getWorldProgress(userId, nextWorld.id);
      if (!exists) {
        await unlockWorldProgress(userId, nextWorld.id);
        worldUnlocked = true;
      }
    }
  }

  const nextLevel = await prisma.level.findFirst({ where: { levelNumber: nextGlobal } });

  return {
    worldUnlocked,
    worldCompleted,
    isFirstAttempt: !existing,
    worldOrder: world.order,
    nextLevelId: nextLevel?.id ?? null,
    nextLevelNumber: nextGlobal,
    perfect,
    completionsInWorld,
  };
}

async function getLevelStates(userId, worldId) {
  const world = await prisma.world.findUnique({
    where: { id: worldId },
    include: { levels: { orderBy: { levelNumber: 'asc' } } },
  });
  if (!world) return null;

  const worldUnlocked = await isWorldUnlocked(userId, world.order);
  const progress = await getWorldProgress(userId, worldId);

  const completions = await prisma.levelCompletion.findMany({
    where: { userId, level: { worldId } },
  });
  const completionMap = new Map(completions.map((c) => [c.levelId, c]));

  const highestUnlocked = worldUnlocked ? (progress?.highestLevelUnlocked ?? world.levels[0].levelNumber) : 0;
  const currentLevelNum = progress?.currentLevel ?? world.levels[0].levelNumber;

  return world.levels.map((level) => {
    const completion = completionMap.get(level.id);
    const inWorldIndex = level.levelNumber - (world.order - 1) * LEVELS_PER_WORLD;
    const globalUnlocked = worldUnlocked && level.levelNumber <= highestUnlocked;
    const passed = completion?.result === 'PASSED';

    let state = 'locked';
    if (!worldUnlocked || !globalUnlocked) state = 'locked';
    else if (passed && completion.isPerfect) state = 'perfect';
    else if (passed) state = 'completed';
    else if (level.levelNumber === currentLevelNum) state = 'current';
    else state = 'unlocked';

    return {
      id: level.id,
      levelNumber: level.levelNumber,
      inWorldIndex,
      name: level.name,
      difficulty: level.difficulty,
      state,
      score: completion?.score ?? null,
      isPerfect: completion?.isPerfect ?? false,
    };
  });
}

async function getContinueAdventure(userId) {
  const worlds = await prisma.world.findMany({ orderBy: { order: 'asc' } });

  for (const world of worlds) {
    const unlocked = await isWorldUnlocked(userId, world.order);
    if (!unlocked) continue;

    const progress = await getWorldProgress(userId, world.id);
    const states = await getLevelStates(userId, world.id);

    const current = states.find((s) => s.state === 'current' || s.state === 'unlocked');
    const incomplete = states.find((s) => s.state === 'current') || states.find((s) => s.state === 'unlocked');

    if (incomplete) {
      return {
        worldId: world.id,
        worldName: world.name,
        levelId: incomplete.id,
        levelNumber: incomplete.levelNumber,
        inWorldIndex: incomplete.inWorldIndex,
        progressPercent: Math.round(((progress?.completedLevels ?? 0) / LEVELS_PER_WORLD) * 100),
        isNewPlayer: (progress?.completedLevels ?? 0) === 0 && incomplete.inWorldIndex === 1,
      };
    }
  }

  const world1 = worlds[0];
  const firstLevel = await prisma.level.findFirst({
    where: { worldId: world1?.id },
    orderBy: { levelNumber: 'asc' },
  });

  return {
    worldId: world1?.id,
    worldName: world1?.name,
    levelId: firstLevel?.id,
    levelNumber: 1,
    inWorldIndex: 1,
    progressPercent: 0,
    isNewPlayer: true,
  };
}

async function getOverallStats(userId) {
  const totalCompleted = await prisma.levelCompletion.count({
    where: { userId, result: 'PASSED' },
  });

  const worlds = await prisma.world.findMany({ orderBy: { order: 'asc' } });
  let worldsCompleted = 0;
  let currentWorld = null;
  let currentLevel = 1;
  let highestLevel = 0;

  for (const world of worlds) {
    const progress = await getWorldProgress(userId, world.id);
    if (!progress) continue;

    if (progress.completedLevels >= LEVELS_PER_WORLD) worldsCompleted++;
    highestLevel = Math.max(highestLevel, progress.highestLevelUnlocked);

    const unlocked = await isWorldUnlocked(userId, world.order);
    if (unlocked && progress.completedLevels < LEVELS_PER_WORLD && !currentWorld) {
      currentWorld = world;
      currentLevel = progress.currentLevel;
    }
  }

  if (!currentWorld && worlds[0]) {
    const p = await getWorldProgress(userId, worlds[0].id);
    currentWorld = worlds[0];
    currentLevel = p?.currentLevel ?? 1;
  }

  const continueInfo = await getContinueAdventure(userId);

  return {
    totalLevelsCompleted: totalCompleted,
    currentWorld: currentWorld?.name ?? 'Nature Explorer',
    currentWorldId: currentWorld?.id,
    currentLevel,
    highestLevelReached: highestLevel,
    worldsCompleted,
    progressPercent: continueInfo.progressPercent,
    continueLevelId: continueInfo.levelId,
    continueWorldId: continueInfo.worldId,
    isNewPlayer: continueInfo.isNewPlayer,
  };
}

async function canPlayLevel(userId, levelId) {
  const level = await prisma.level.findUnique({
    where: { id: levelId },
    include: { world: true },
  });
  if (!level) return false;

  const worldUnlocked = await isWorldUnlocked(userId, level.world.order);
  if (!worldUnlocked) return false;

  const progress = await getWorldProgress(userId, level.worldId);
  if (!progress) return level.levelNumber === 1 && level.world.order === 1;

  return level.levelNumber <= progress.highestLevelUnlocked;
}

module.exports = {
  ensureUserProgress,
  isWorldUnlocked,
  getWorldProgress,
  recordLevelCompletion,
  getLevelStates,
  getContinueAdventure,
  getOverallStats,
  canPlayLevel,
  LEVELS_PER_WORLD,
  WORLD_UNLOCK_MIN,
};
