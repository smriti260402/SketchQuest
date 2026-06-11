const prisma = require('../utils/prisma');

async function listUsers({ search, status, page = 1, limit = 20 }) {
  const where = {};
  if (status) where.status = status;
  if (search) {
    where.OR = [
      { username: { contains: search, mode: 'insensitive' } },
      { email: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [users, total] = await Promise.all([
    prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: (page - 1) * limit,
      take: limit,
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        status: true,
        playerLevel: true,
        xp: true,
        coins: true,
        diamonds: true,
        createdAt: true,
      },
    }),
    prisma.user.count({ where }),
  ]);

  return { users, total, page, limit };
}

async function getUserDetail(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      username: true,
      email: true,
      role: true,
      status: true,
      avatar: true,
      playerLevel: true,
      xp: true,
      coins: true,
      diamonds: true,
      currentStreak: true,
      highestStreak: true,
      createdAt: true,
      achievements: {
        include: { achievement: true },
        where: { completed: true },
      },
      levelCompletions: {
        orderBy: { completedAt: 'desc' },
        take: 20,
        include: { level: { select: { name: true, levelNumber: true } } },
      },
      gameSessions: {
        orderBy: { startedAt: 'desc' },
        take: 20,
        select: { word: true, score: true, result: true, startedAt: true },
      },
      playerPerformance: true,
    },
  });

  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  const friends = await prisma.friendship.count({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
  });

  return { ...user, friendCount: friends };
}

async function suspendUser(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: { status: 'SUSPENDED' },
    select: { id: true, username: true, status: true },
  });
}

async function reactivateUser(userId) {
  return prisma.user.update({
    where: { id: userId },
    data: { status: 'ACTIVE' },
    select: { id: true, username: true, status: true },
  });
}

async function deleteUser(userId, adminId) {
  if (userId === adminId) {
    const err = new Error('Cannot delete your own admin account');
    err.status = 400;
    throw err;
  }
  await prisma.user.delete({ where: { id: userId } });
  return { deleted: true };
}

module.exports = { listUsers, getUserDetail, suspendUser, reactivateUser, deleteUser };
