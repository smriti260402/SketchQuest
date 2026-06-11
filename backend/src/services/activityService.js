const prisma = require('../utils/prisma');

const MAX_ACTIVITIES_PER_USER = 30;

async function logActivity(userId, type, message, metadata = null) {
  await prisma.friendActivity.create({
    data: { userId, type, message, metadata: metadata || undefined },
  });

  const excess = await prisma.friendActivity.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    skip: MAX_ACTIVITIES_PER_USER,
    select: { id: true },
  });
  if (excess.length) {
    await prisma.friendActivity.deleteMany({
      where: { id: { in: excess.map((e) => e.id) } },
    });
  }
}

async function getFriendsActivity(userId, limit = 30) {
  const friendships = await prisma.friendship.findMany({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
  });
  const friendIds = friendships.map((f) =>
    f.userOneId === userId ? f.userTwoId : f.userOneId
  );
  friendIds.push(userId);

  const activities = await prisma.friendActivity.findMany({
    where: { userId: { in: friendIds } },
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: {
      user: { select: { id: true, username: true, avatar: true, playerLevel: true } },
    },
  });

  return activities.map((a) => ({
    id: a.id,
    type: a.type,
    message: a.message,
    createdAt: a.createdAt,
    user: {
      id: a.user.id,
      username: a.user.username,
      avatar: a.user.avatar,
      playerLevel: a.user.playerLevel,
    },
  }));
}

module.exports = { logActivity, getFriendsActivity };
