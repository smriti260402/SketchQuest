const prisma = require('../utils/prisma');

async function startSession(userId) {
  return prisma.userSession.create({ data: { userId } });
}

async function endSession(sessionId) {
  const session = await prisma.userSession.findUnique({ where: { id: sessionId } });
  if (!session || session.endedAt) return null;

  const endedAt = new Date();
  const duration = Math.round((endedAt - session.startedAt) / 1000);
  return prisma.userSession.update({
    where: { id: sessionId },
    data: { endedAt, duration },
  });
}

async function endLatestSession(userId) {
  const session = await prisma.userSession.findFirst({
    where: { userId, endedAt: null },
    orderBy: { startedAt: 'desc' },
  });
  if (!session) return null;
  return endSession(session.id);
}

module.exports = { startSession, endSession, endLatestSession };
