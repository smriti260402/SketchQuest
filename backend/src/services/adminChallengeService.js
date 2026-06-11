const prisma = require('../utils/prisma');

async function listChallenges({ difficulty, status, page = 1, limit = 20 }) {
  const where = {};
  if (difficulty) where.difficulty = difficulty;
  if (status) where.status = status;

  const [challenges, total] = await Promise.all([
    prisma.challengeTemplate.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.challengeTemplate.count({ where }),
  ]);

  return { challenges, total, page, limit };
}

async function createChallenge(data) {
  return prisma.challengeTemplate.create({ data });
}

async function updateChallenge(id, data) {
  return prisma.challengeTemplate.update({ where: { id }, data });
}

async function disableChallenge(id) {
  return prisma.challengeTemplate.update({
    where: { id },
    data: { status: 'DISABLED' },
  });
}

async function deleteChallenge(id) {
  await prisma.challengeTemplate.delete({ where: { id } });
  return { deleted: true };
}

module.exports = {
  listChallenges,
  createChallenge,
  updateChallenge,
  disableChallenge,
  deleteChallenge,
};
