const prisma = require('../utils/prisma');

async function logEvent(eventType, userId = null, eventData = null) {
  try {
    await prisma.analyticsEvent.create({
      data: {
        userId,
        eventType,
        eventData: eventData || undefined,
      },
    });
  } catch {
    // never block gameplay
  }
}

async function getRecentActivity(limit = 30) {
  const events = await prisma.analyticsEvent.findMany({
    orderBy: { createdAt: 'desc' },
    take: limit,
    include: { user: { select: { username: true } } },
  });

  return events.map((e) => ({
    id: e.id,
    type: e.eventType,
    username: e.user?.username ?? 'System',
    data: e.eventData,
    createdAt: e.createdAt,
  }));
}

module.exports = { logEvent, getRecentActivity };
