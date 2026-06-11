const prisma = require('../utils/prisma');
const { AVATARS, resolveAvatarUrl } = require('../constants/avatars');
const { sanitizeUser } = require('./authService');
const { hashPassword, verifyPassword } = require('../security/password');
const XP_PER_LEVEL = 500;

function getXpForNextLevel(level) {
  return level * XP_PER_LEVEL;
}

async function updateProfile(userId, { username, email, avatarId }) {
  const data = {};
  if (username) data.username = username;
  if (email) data.email = email.toLowerCase();
  if (avatarId) {
    if (!AVATARS[avatarId]) {
      const err = new Error('Invalid avatar selection');
      err.status = 400;
      throw err;
    }
    data.avatarId = avatarId;
    data.avatar = resolveAvatarUrl(avatarId);
  }

  const user = await prisma.user.update({ where: { id: userId }, data });
  return sanitizeUser(user);
}

async function completeOnboarding(userId, { avatarId }) {
  const data = { onboardingCompleted: true };
  if (avatarId && AVATARS[avatarId]) {
    data.avatarId = avatarId;
    data.avatar = resolveAvatarUrl(avatarId);
  }

  const user = await prisma.user.update({ where: { id: userId }, data });
  return sanitizeUser(user);
}

async function getSettings(userId) {
  let settings = await prisma.userSettings.findUnique({ where: { userId } });
  if (!settings) {
    settings = await prisma.userSettings.create({ data: { userId } });
  }
  return settings;
}

async function updateSettings(userId, payload) {
  const allowed = [
    'music',
    'soundEffects',
    'notifications',
    'darkMode',
    'theme',
    'brushSize',
    'highContrast',
    'reducedMotion',
  ];
  const data = {};
  for (const key of allowed) {
    if (payload[key] !== undefined) data[key] = payload[key];
  }

  return prisma.userSettings.upsert({
    where: { userId },
    create: { userId, ...data },
    update: data,
  });
}

async function changePassword(userId, { currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await verifyPassword(currentPassword, user.passwordHash);
  if (!valid) {
    const err = new Error('Current password is incorrect');
    err.status = 400;
    throw err;
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({ where: { id: userId }, data: { passwordHash } });
  await prisma.refreshToken.deleteMany({ where: { userId } });
  return { message: 'Password updated successfully' };
}

async function deleteAccount(userId, { password }) {
  const user = await prisma.user.findUnique({ where: { id: userId } });
  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Password is incorrect');
    err.status = 400;
    throw err;
  }

  await prisma.user.delete({ where: { id: userId } });
  return { message: 'Account deleted successfully' };
}

async function getProfileStats(userId) {
  const progressService = require('./progressService');
  const overall = await progressService.getOverallStats(userId);

  const completions = await prisma.levelCompletion.findMany({
    where: { userId, result: 'PASSED' },
    select: { confidence: true },
  });

  const avgConfidence =
    completions.length > 0
      ? Math.round(completions.reduce((s, c) => s + c.confidence, 0) / completions.length)
      : 0;

  const hintService = require('./hintService');
  const dailyChallengeService = require('./dailyChallengeService');
  const hintStats = await hintService.getHintAnalytics(userId);
  const dailyStats = await dailyChallengeService.getDailyStats(userId);
  const achievementService = require('./achievementService');
  const achievementStats = await achievementService.getProgress(userId);

  return {
    gamesPlayed: overall.totalLevelsCompleted,
    levelsCompleted: overall.totalLevelsCompleted,
    totalLevelsCompleted: overall.totalLevelsCompleted,
    currentWorld: overall.currentWorld,
    currentLevel: overall.currentLevel,
    highestLevelReached: overall.highestLevelReached,
    worldsCompleted: overall.worldsCompleted,
    averageAccuracy: avgConfidence,
    achievementsEarned: await prisma.userAchievement.count({ where: { userId, completed: true } }),
    ...hintStats,
    ...dailyStats,
    achievementCompletionRate: achievementStats.completionRate,
    achievementsUnlocked: achievementStats.unlocked,
    achievementsClaimed: achievementStats.claimed,
    rareAchievements: achievementStats.rareAchievements,
    totalAchievementRewards: achievementStats.totalRewardsEarned,
  };
}

function getProgress(user) {
  const xpForNext = getXpForNextLevel(user.level);
  const xpInLevel = user.xp % xpForNext || user.xp;
  const percent = Math.min(100, Math.round((xpInLevel / xpForNext) * 100));
  return {
    currentLevel: user.level,
    xp: user.xp,
    xpInLevel,
    xpForNext,
    percent,
  };
}

module.exports = {
  updateProfile,
  completeOnboarding,
  getSettings,
  updateSettings,
  changePassword,
  deleteAccount,
  getProfileStats,
  getProgress,
  getXpForNextLevel,
};
