require('dotenv').config();

const express = require('express');
const { createCorsOptions, createHelmetMiddleware } = require('./security');
const requestLogger = require('./logger/requestLogger');
const logger = require('./logger');
const { initSentry } = require('./services/sentryService');
const { connectRedis, disconnect: disconnectRedis } = require('./services/redisService');
const { recordLatency } = require('./services/monitoringService');
const { generalApiLimiter } = require('./middlewares/rateLimiter');
const errorHandler = require('./middlewares/errorHandler');

const authRoutes = require('./routes/authRoutes');
const userRoutes = require('./routes/userRoutes');
const gameRoutes = require('./routes/gameRoutes');
const worldRoutes = require('./routes/worldRoutes');
const economyRoutes = require('./routes/economyRoutes');
const hintRoutes = require('./routes/hintRoutes');
const dailyChallengeRoutes = require('./routes/dailyChallengeRoutes');
const streakRoutes = require('./routes/streakRoutes');
const achievementRoutes = require('./routes/achievementRoutes');
const friendRoutes = require('./routes/friendRoutes');
const leaderboardRoutes = require('./routes/leaderboardRoutes');
const difficultyRoutes = require('./routes/difficultyRoutes');
const challengeRoutes = require('./routes/challengeRoutes');
const adminRoutes = require('./routes/adminRoutes');
const healthRoutes = require('./routes/healthRoutes');

initSentry();

const app = express();
const PORT = process.env.PORT || 5000;

app.set('trust proxy', 1);
app.use(createHelmetMiddleware());
app.use((req, res, next) => {
  const cors = require('cors');
  cors(createCorsOptions())(req, res, (err) => {
    if (err) {
      return res.status(403).json({ error: 'CORS policy violation' });
    }
    next();
  });
});
app.use(express.json({ limit: '10mb' }));
app.use(requestLogger);
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => recordLatency(Date.now() - start));
  next();
});

app.use('/api/health', healthRoutes);
app.use('/api', generalApiLimiter);
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/worlds', worldRoutes);
app.use('/api/economy', economyRoutes);
app.use('/api/hints', hintRoutes);
app.use('/api/daily-challenge', dailyChallengeRoutes);
app.use('/api/streak', streakRoutes);
app.use('/api/achievements', achievementRoutes);
app.use('/api/friends', friendRoutes);
app.use('/api/leaderboards', leaderboardRoutes);
app.use('/api/difficulty', difficultyRoutes);
app.use('/api/challenges', challengeRoutes);
app.use('/api/admin', adminRoutes);

app.use(errorHandler);

const { ensureAchievementsSeeded } = require('./services/achievementService');
const { ensureDefaults } = require('./services/adminConfigService');

async function start() {
  await connectRedis();
  ensureAchievementsSeeded().catch((err) => logger.error('Achievement seed failed', { message: err.message }));
  ensureDefaults().catch((err) => logger.error('Config defaults failed', { message: err.message }));

  const server = app.listen(PORT, () => {
    logger.info(`SketchQuest API running on port ${PORT}`, { env: process.env.NODE_ENV || 'development' });
  });

  const shutdown = async (signal) => {
    logger.info(`${signal} received — shutting down gracefully`);
    server.close(async () => {
      await disconnectRedis();
      const prisma = require('./utils/prisma');
      await prisma.$disconnect();
      process.exit(0);
    });
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

if (require.main === module) {
  start().catch((err) => {
    logger.error('Failed to start server', { message: err.message, stack: err.stack });
    process.exit(1);
  });
}

module.exports = app;
