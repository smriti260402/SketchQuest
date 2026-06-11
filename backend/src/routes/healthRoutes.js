const { Router } = require('express');
const healthService = require('../services/healthService');

const router = Router();

router.get('/', async (_req, res) => {
  const health = await healthService.getHealth();
  const statusCode = health.status === 'healthy' ? 200 : 503;
  res.status(statusCode).json(health);
});

router.get('/ready', async (_req, res) => {
  const db = await healthService.checkDatabase();
  if (!db.ok) {
    return res.status(503).json({ status: 'not_ready', database: db.status });
  }
  res.json({ status: 'ready' });
});

module.exports = router;
