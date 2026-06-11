const prisma = require('../utils/prisma');
const { resolveAvatarUrl } = require('../constants/avatars');
const { signAccessToken, signRefreshToken, verifyRefreshToken } = require('../utils/jwt');
const { hashToken, generateSecureToken } = require('../utils/tokens');
const { hashPassword, verifyPassword } = require('../security/password');
const logger = require('../logger');
const REFRESH_DAYS = 7;
const RESET_HOURS = 1;

function sanitizeUser(user) {
  const { passwordHash, refreshTokens, passwordResetTokens, settings, ...safe } = user;
  return safe;
}

function formatMeResponse(user, economy = null) {
  return {
    id: user.id,
    username: user.username,
    email: user.email,
    role: user.role ?? 'USER',
    status: user.status ?? 'ACTIVE',
    avatar: user.avatar,
    avatarId: user.avatarId,
    level: user.playerLevel ?? user.level,
    playerLevel: user.playerLevel ?? user.level,
    xp: user.xp,
    coins: user.coins,
    diamonds: user.diamonds,
    currentStreak: user.currentStreak,
    highestStreak: user.highestStreak,
    onboardingCompleted: user.onboardingCompleted,
    economy,
  };
}

async function createDefaultSettings(userId) {
  return prisma.userSettings.create({ data: { userId } });
}

async function storeRefreshToken(userId, refreshToken) {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + REFRESH_DAYS);

  await prisma.refreshToken.create({
    data: {
      userId,
      tokenHash: hashToken(refreshToken),
      expiresAt,
    },
  });
}

async function createTokenPair(user) {
  const payload = { userId: user.id, email: user.email, role: user.role ?? 'USER' };
  const accessToken = signAccessToken(payload);
  const refreshToken = signRefreshToken(payload);
  await storeRefreshToken(user.id, refreshToken);
  return { accessToken, refreshToken };
}

async function register({ username, email, password }) {
  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      username,
      email: email.toLowerCase(),
      passwordHash,
      avatarId: 'explorer',
      avatar: resolveAvatarUrl('explorer'),
      onboardingCompleted: false,
    },
  });

  await createDefaultSettings(user.id);
  const { ensureUserProgress } = require('./progressService');
  await ensureUserProgress(user.id);
  const { logEvent } = require('./eventService');
  await logEvent('USER_REGISTERED', user.id, { username: user.username });
  const tokens = await createTokenPair(user);
  return { user: sanitizeUser(user), ...tokens };
}

async function login({ email, password }) {
  const user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
  });

  if (!user) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    const err = new Error('Invalid email or password');
    err.status = 401;
    throw err;
  }

  logger.info('User login', { userId: user.id, email: user.email });

  if (user.status === 'SUSPENDED') {
    const err = new Error('Account suspended');
    err.status = 403;
    throw err;
  }

  const { logEvent } = require('./eventService');
  const { startSession } = require('./sessionTrackingService');
  await logEvent('LOGIN', user.id);
  await startSession(user.id);

  const tokens = await createTokenPair(user);
  return { user: sanitizeUser(user), ...tokens };
}

async function refresh(refreshToken) {
  let decoded;
  try {
    decoded = verifyRefreshToken(refreshToken);
  } catch {
    const err = new Error('Invalid refresh token');
    err.status = 401;
    throw err;
  }

  const stored = await prisma.refreshToken.findUnique({
    where: { tokenHash: hashToken(refreshToken) },
    include: { user: true },
  });

  if (!stored || stored.expiresAt < new Date() || stored.userId !== decoded.userId) {
    const err = new Error('Invalid refresh token');
    err.status = 401;
    throw err;
  }

  await prisma.refreshToken.delete({ where: { id: stored.id } });
  const tokens = await createTokenPair(stored.user);
  return { user: sanitizeUser(stored.user), ...tokens };
}

async function logout(refreshToken) {
  if (refreshToken) {
    await prisma.refreshToken.deleteMany({
      where: { tokenHash: hashToken(refreshToken) },
    });
  }
  return { message: 'Logged out successfully' };
}

async function logoutAll(userId) {
  await prisma.refreshToken.deleteMany({ where: { userId } });
  const { logEvent } = require('./eventService');
  const { endLatestSession } = require('./sessionTrackingService');
  await logEvent('LOGOUT', userId);
  await endLatestSession(userId);
  return { message: 'Logged out successfully' };
}

async function getUserById(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { settings: true },
  });
  if (!user) {
    const err = new Error('User not found');
    err.status = 404;
    throw err;
  }
  return sanitizeUser(user);
}

async function forgotPassword(email) {
  const user = await prisma.user.findUnique({ where: { email: email.toLowerCase() } });
  if (!user) {
    return { message: 'If that email exists, a reset link has been sent.' };
  }

  const rawToken = generateSecureToken();
  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + RESET_HOURS);

  await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
  await prisma.passwordResetToken.create({
    data: {
      userId: user.id,
      tokenHash: hashToken(rawToken),
      expiresAt,
    },
  });

  const resetUrl = `${process.env.APP_URL || 'http://localhost:5173'}/reset-password?token=${rawToken}`;
  console.log(`[Mock Email] Password reset for ${user.email}: ${resetUrl}`);

  return {
    message: 'If that email exists, a reset link has been sent.',
    ...(process.env.NODE_ENV !== 'production' && { resetToken: rawToken, resetUrl }),
  };
}

async function resetPassword({ token, password }) {
  const stored = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { user: true },
  });

  if (!stored || stored.usedAt || stored.expiresAt < new Date()) {
    const err = new Error('Invalid or expired reset token');
    err.status = 400;
    throw err;
  }

  const passwordHash = await hashPassword(password);
  await prisma.$transaction([
    prisma.user.update({ where: { id: stored.userId }, data: { passwordHash } }),
    prisma.passwordResetToken.update({ where: { id: stored.id }, data: { usedAt: new Date() } }),
    prisma.refreshToken.deleteMany({ where: { userId: stored.userId } }),
  ]);

  return { message: 'Password reset successful. Please log in.' };
}

function getGoogleOAuthPlaceholder() {
  return {
    enabled: Boolean(process.env.GOOGLE_CLIENT_ID),
    authUrl: process.env.GOOGLE_CLIENT_ID
      ? `https://accounts.google.com/o/oauth2/v2/auth?client_id=${process.env.GOOGLE_CLIENT_ID}&redirect_uri=${encodeURIComponent(process.env.GOOGLE_REDIRECT_URI || '')}&response_type=code&scope=email%20profile`
      : null,
    message: process.env.GOOGLE_CLIENT_ID
      ? 'Google OAuth configured'
      : 'Google OAuth not configured. Set GOOGLE_CLIENT_ID and GOOGLE_REDIRECT_URI.',
  };
}

async function googleOAuthPlaceholder() {
  const err = new Error(
    'Google OAuth is not fully configured. Add GOOGLE_CLIENT_ID and GOOGLE_REDIRECT_URI to enable.'
  );
  err.status = 501;
  throw err;
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  logoutAll,
  getUserById,
  forgotPassword,
  resetPassword,
  sanitizeUser,
  formatMeResponse,
  getGoogleOAuthPlaceholder,
  googleOAuthPlaceholder,
};
