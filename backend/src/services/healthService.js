const prisma = require('../utils/prisma');
const redisService = require('./redisService');
const sentryService = require('./sentryService');

const AI_SERVICE_URL = process.env.AI_SERVICE_URL || 'http://localhost:8000';
const RECOGNITION_SERVICE_URL = process.env.RECOGNITION_SERVICE_URL || 'http://localhost:8001';

async function checkDatabase() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    return { status: 'connected', ok: true };
  } catch (err) {
    return { status: 'disconnected', ok: false, error: err.message };
  }
}

async function checkRedis() {
  if (!process.env.REDIS_URL) {
    return { status: 'not_configured', ok: true };
  }
  const ok = await redisService.ping();
  return { status: ok ? 'connected' : 'disconnected', ok };
}

async function checkHttpService(url, label) {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 5000);
    const res = await fetch(`${url}/health`, { signal: controller.signal });
    clearTimeout(timeout);
    const ok = res.ok;
    let body = null;
    try {
      body = await res.json();
    } catch {
      body = null;
    }
    return { status: ok ? 'connected' : 'unhealthy', ok, service: label, details: body };
  } catch (err) {
    return { status: 'disconnected', ok: false, service: label, error: err.message };
  }
}

async function getHealth() {
  const [database, redis, aiService, recognitionService] = await Promise.all([
    checkDatabase(),
    checkRedis(),
    checkHttpService(AI_SERVICE_URL, 'ai-service'),
    checkHttpService(RECOGNITION_SERVICE_URL, 'recognition-service'),
  ]);

  const checks = { database, redis, aiService, recognitionService };
  const healthy = Object.values(checks).every((c) => c.ok);

  return {
    status: healthy ? 'healthy' : 'degraded',
    database: database.status,
    redis: redis.status,
    aiService: aiService.status,
    recognitionService: recognitionService.status,
    sentry: sentryService.isEnabled() ? 'enabled' : 'disabled',
    timestamp: new Date().toISOString(),
    checks,
  };
}

async function getProductionChecklist() {
  const health = await getHealth();
  const backupsEnabled = process.env.BACKUP_ENABLED === 'true';
  const httpsEnabled =
    process.env.HTTPS_ENABLED === 'true' ||
    (process.env.ALLOWED_ORIGINS || '').includes('https://');

  return {
    databaseConnected: health.checks.database.ok,
    redisConnected: health.checks.redis.ok || health.checks.redis.status === 'not_configured',
    aiServiceOnline: health.checks.aiService.ok,
    recognitionServiceOnline: health.checks.recognitionService.ok,
    sentryEnabled: sentryService.isEnabled(),
    backupsEnabled,
    httpsEnabled,
    corsConfigured: Boolean(process.env.ALLOWED_ORIGINS),
    jwtSecretConfigured: Boolean(process.env.JWT_SECRET) && process.env.JWT_SECRET !== 'dev-secret-change-me',
    refreshSecretConfigured: Boolean(process.env.JWT_REFRESH_SECRET),
    allPassed:
      health.checks.database.ok &&
      health.checks.aiService.ok &&
      sentryService.isEnabled() &&
      backupsEnabled &&
      httpsEnabled,
    health,
  };
}

module.exports = { getHealth, getProductionChecklist, checkDatabase, checkRedis };
