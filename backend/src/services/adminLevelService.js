const prisma = require('../utils/prisma');
const { getDifficultyConfig } = require('../constants/game');

async function listWorlds() {
  return prisma.world.findMany({
    orderBy: { order: 'asc' },
    include: {
      levels: { orderBy: { levelNumber: 'asc' } },
      _count: { select: { levels: true } },
    },
  });
}

async function listLevels({ worldId, page = 1, limit = 40 }) {
  const where = worldId ? { worldId } : {};
  const [levels, total] = await Promise.all([
    prisma.level.findMany({
      where,
      include: { world: { select: { name: true, order: true } } },
      orderBy: { levelNumber: 'asc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.level.count({ where }),
  ]);

  return {
    levels: levels.map((l) => ({
      ...l,
      passThreshold: getDifficultyConfig(l.difficulty).passThreshold,
    })),
    total,
    page,
    limit,
  };
}

async function updateLevel(id, data) {
  const allowed = ['name', 'difficulty', 'word', 'clue', 'hint1', 'hint2', 'hint3', 'isLocked'];
  const update = {};
  for (const key of allowed) {
    if (data[key] !== undefined) update[key] = data[key];
  }
  return prisma.level.update({ where: { id }, data: update });
}

module.exports = { listWorlds, listLevels, updateLevel };
