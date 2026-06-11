const prisma = require('../utils/prisma');
const activityService = require('./activityService');

function sortPair(a, b) {
  return a < b ? [a, b] : [b, a];
}

async function areFriends(userId, otherId) {
  const [one, two] = sortPair(userId, otherId);
  const f = await prisma.friendship.findUnique({
    where: { userOneId_userTwoId: { userOneId: one, userTwoId: two } },
  });
  return Boolean(f);
}

function formatPublicUser(user) {
  return {
    id: user.id,
    username: user.username,
    avatar: user.avatar,
    playerLevel: user.playerLevel ?? user.level,
    isOnline: Date.now() - new Date(user.updatedAt).getTime() < 5 * 60 * 1000,
  };
}

async function searchUsers(userId, query) {
  if (!query || query.length < 2) return [];

  const q = query.trim();
  const orFilters = [
    { username: { contains: q, mode: 'insensitive' } },
    { email: { contains: q, mode: 'insensitive' } },
  ];
  if (q.length >= 8) orFilters.push({ id: q });

  const users = await prisma.user.findMany({
    where: {
      id: { not: userId },
      OR: orFilters,
    },
    take: 20,
    select: {
      id: true,
      username: true,
      avatar: true,
      playerLevel: true,
      level: true,
      updatedAt: true,
    },
  });

  const results = [];
  for (const u of users) {
    const friends = await areFriends(userId, u.id);
    const pending = await prisma.friendRequest.findFirst({
      where: {
        status: 'PENDING',
        OR: [
          { senderId: userId, receiverId: u.id },
          { senderId: u.id, receiverId: userId },
        ],
      },
    });
    results.push({
      ...formatPublicUser(u),
      isFriend: friends,
      requestPending: Boolean(pending),
      requestSentByMe: pending?.senderId === userId,
    });
  }
  return results;
}

async function sendRequest(senderId, receiverId) {
  if (senderId === receiverId) {
    const err = new Error('Cannot send request to yourself');
    err.status = 400;
    throw err;
  }
  if (await areFriends(senderId, receiverId)) {
    const err = new Error('Already friends');
    err.status = 400;
    throw err;
  }

  const existing = await prisma.friendRequest.findFirst({
    where: {
      OR: [
        { senderId, receiverId },
        { senderId: receiverId, receiverId: senderId },
      ],
      status: 'PENDING',
    },
  });
  if (existing) {
    const err = new Error('Friend request already pending');
    err.status = 400;
    throw err;
  }

  const receiver = await prisma.user.findUnique({ where: { id: receiverId } });
  if (!receiver) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }

  const request = await prisma.friendRequest.create({
    data: { senderId, receiverId },
    include: {
      sender: { select: { id: true, username: true, avatar: true, playerLevel: true } },
      receiver: { select: { id: true, username: true, avatar: true, playerLevel: true } },
    },
  });

  const { logEvent } = require('./eventService');
  logEvent('FRIEND_REQUEST_SENT', senderId, { receiverId }).catch(() => {});
  return request;
}

async function getIncomingRequests(userId) {
  const requests = await prisma.friendRequest.findMany({
    where: { receiverId: userId, status: 'PENDING' },
    orderBy: { createdAt: 'desc' },
    include: {
      sender: { select: { id: true, username: true, avatar: true, playerLevel: true, level: true, updatedAt: true } },
    },
  });
  return requests.map((r) => ({
    id: r.id,
    sender: formatPublicUser(r.sender),
    createdAt: r.createdAt,
  }));
}

async function acceptRequest(userId, requestId) {
  const request = await prisma.friendRequest.findFirst({
    where: { id: requestId, receiverId: userId, status: 'PENDING' },
    include: { sender: true },
  });
  if (!request) {
    const err = new Error('Request not found');
    err.status = 404;
    throw err;
  }

  const [one, two] = sortPair(userId, request.senderId);

  await prisma.$transaction([
    prisma.friendship.create({ data: { userOneId: one, userTwoId: two } }),
    prisma.friendRequest.delete({ where: { id: requestId } }),
  ]);

  const { logEvent } = require('./eventService');
  logEvent('FRIEND_REQUEST_ACCEPTED', userId, { senderId: request.senderId }).catch(() => {});

  const receiver = await prisma.user.findUnique({ where: { id: userId } });
  await activityService.logActivity(
    userId,
    'FRIEND_ADDED',
    `${receiver.username} and ${request.sender.username} are now friends`
  );

  return { message: 'Friend added successfully', friend: formatPublicUser(request.sender) };
}

async function rejectRequest(userId, requestId) {
  const request = await prisma.friendRequest.findFirst({
    where: { id: requestId, receiverId: userId, status: 'PENDING' },
  });
  if (!request) {
    const err = new Error('Request not found');
    err.status = 404;
    throw err;
  }

  await prisma.friendRequest.update({
    where: { id: requestId },
    data: { status: 'REJECTED' },
  });
  return { message: 'Friend request rejected' };
}

async function getFriends(userId) {
  const friendships = await prisma.friendship.findMany({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
    orderBy: { createdAt: 'desc' },
  });

  const friends = [];
  for (const f of friendships) {
    const friendId = f.userOneId === userId ? f.userTwoId : f.userOneId;
    const user = await prisma.user.findUnique({
      where: { id: friendId },
      select: { id: true, username: true, avatar: true, playerLevel: true, level: true, updatedAt: true },
    });
    if (user) friends.push({ friendshipId: f.id, ...formatPublicUser(user), friendsSince: f.createdAt });
  }
  return friends;
}

async function removeFriend(userId, friendId) {
  if (!(await areFriends(userId, friendId))) {
    const err = new Error('Not friends');
    err.status = 400;
    throw err;
  }
  const [one, two] = sortPair(userId, friendId);
  await prisma.friendship.delete({
    where: { userOneId_userTwoId: { userOneId: one, userTwoId: two } },
  });
  return { message: 'Friend removed' };
}

async function getFriendProfile(userId, friendId) {
  if (!(await areFriends(userId, friendId))) {
    const err = new Error('Not friends with this user');
    err.status = 403;
    throw err;
  }

  const user = await prisma.user.findUnique({
    where: { id: friendId },
    select: {
      id: true,
      username: true,
      avatar: true,
      playerLevel: true,
      level: true,
      xp: true,
      coins: true,
      diamonds: true,
      currentStreak: true,
      highestStreak: true,
      updatedAt: true,
    },
  });

  const levelsCompleted = await prisma.levelCompletion.count({
    where: { userId: friendId, result: 'PASSED' },
  });
  const gamesPlayed = await prisma.gameSession.count({
    where: { userId: friendId, result: { in: ['PASSED', 'FAILED'] } },
  });
  const achievementsEarned = await prisma.userAchievement.count({
    where: { userId: friendId, completed: true },
  });

  return {
    ...formatPublicUser(user),
    xp: user.xp,
    coins: user.coins,
    diamonds: user.diamonds,
    currentStreak: user.currentStreak,
    longestStreak: user.highestStreak,
    levelsCompleted,
    gamesPlayed,
    achievementsEarned,
  };
}

async function getSocialStats(userId) {
  const friendsCount = await prisma.friendship.count({
    where: { OR: [{ userOneId: userId }, { userTwoId: userId }] },
  });
  const pendingRequests = await prisma.friendRequest.count({
    where: { receiverId: userId, status: 'PENDING' },
  });

  const won = await prisma.friendChallenge.count({
    where: { winnerId: userId, status: 'COMPLETED' },
  });
  const lost = await prisma.friendChallenge.count({
    where: {
      status: 'COMPLETED',
      winnerId: { not: userId },
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
  });
  const total = won + lost;
  const activeChallenges = await prisma.friendChallenge.count({
    where: {
      status: { in: ['PENDING', 'ACTIVE'] },
      OR: [{ creatorId: userId }, { opponentId: userId }],
    },
  });

  return {
    friendsCount,
    pendingRequests,
    challengesWon: won,
    challengesLost: lost,
    winRate: total > 0 ? Math.round((won / total) * 100) : 0,
    activeChallenges,
  };
}

async function getNotifications(userId) {
  const requests = await getIncomingRequests(userId);
  const pendingChallenges = await prisma.friendChallenge.findMany({
    where: { opponentId: userId, status: 'PENDING' },
    include: {
      creator: { select: { id: true, username: true, avatar: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: 10,
  });

  const completedChallenges = await prisma.friendChallenge.findMany({
    where: {
      status: 'COMPLETED',
      OR: [{ creatorId: userId }, { opponentId: userId }],
      completedAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) },
    },
    include: {
      creator: { select: { username: true } },
      opponent: { select: { username: true } },
    },
    orderBy: { completedAt: 'desc' },
    take: 5,
  });

  return {
    friendRequests: requests,
    challengeInvites: pendingChallenges.map((c) => ({
      id: c.id,
      challengeCode: c.challengeCode,
      from: c.creator,
      createdAt: c.createdAt,
    })),
    challengeResults: completedChallenges.map((c) => ({
      id: c.id,
      challengeCode: c.challengeCode,
      winnerId: c.winnerId,
      youWon: c.winnerId === userId,
      opponent:
        c.creatorId === userId ? c.opponent.username : c.creator.username,
      completedAt: c.completedAt,
    })),
  };
}

module.exports = {
  searchUsers,
  sendRequest,
  getIncomingRequests,
  acceptRequest,
  rejectRequest,
  getFriends,
  removeFriend,
  getFriendProfile,
  getSocialStats,
  getNotifications,
  areFriends,
  formatPublicUser,
};
