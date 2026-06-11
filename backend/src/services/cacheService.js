const redisService = require('./redisService');
const logger = require('../logger');

const TTL = {
  LEADERBOARD: 5 * 60 * 1000,
  DAILY_CHALLENGE: 24 * 60 * 60 * 1000,
  USER_STATS: 10 * 60 * 1000,
  ANALYTICS: 30 * 60 * 1000,
  CHALLENGE: 24 * 60 * 60 * 1000,
};

const memoryStore = new Map();

function challengeKey(userId, levelId) {
  return `challenge:${userId}:${levelId}`;
}

function leaderboardKey(category) {
  return `leaderboard:${category}`;
}

function dailyChallengeKey(dateKey) {
  return `daily:${dateKey}`;
}

function userStatsKey(userId) {
  return `stats:${userId}`;
}

function analyticsKey(scope) {
  return `analytics:${scope}`;
}

function memoryGet(key) {
  const entry = memoryStore.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    memoryStore.delete(key);
    return null;
  }
  return entry.value;
}

function memorySet(key, value, ttlMs) {
  memoryStore.set(key, { value, expires: Date.now() + ttlMs });
}

async function get(key) {
  const redis = await redisService.getClient();
  if (redis?.isOpen) {
    try {
      const raw = await redis.get(key);
      if (raw) return JSON.parse(raw);
    } catch (err) {
      logger.warn('Redis get failed', { key, message: err.message });
    }
  }
  return memoryGet(key);
}

async function set(key, value, ttlMs = TTL.CHALLENGE) {
  const redis = await redisService.getClient();
  if (redis?.isOpen) {
    try {
      await redis.setEx(key, Math.ceil(ttlMs / 1000), JSON.stringify(value));
      return;
    } catch (err) {
      logger.warn('Redis set failed', { key, message: err.message });
    }
  }
  memorySet(key, value, ttlMs);
}

async function del(key) {
  const redis = await redisService.getClient();
  if (redis?.isOpen) {
    try {
      await redis.del(key);
    } catch (err) {
      logger.warn('Redis del failed', { key, message: err.message });
    }
  }
  memoryStore.delete(key);
}

async function getOrSet(key, fetchFn, ttlMs = TTL.CHALLENGE) {
  const cached = await get(key);
  if (cached !== null) return { value: cached, fromCache: true };

  const value = await fetchFn();
  await set(key, value, ttlMs);
  return { value, fromCache: false };
}

module.exports = {
  TTL,
  challengeKey,
  leaderboardKey,
  dailyChallengeKey,
  userStatsKey,
  analyticsKey,
  get,
  set,
  del,
  getOrSet,
  CACHE_TTL_MS: TTL.CHALLENGE,
};
