const hintService = require('../services/hintService');

async function purchaseHint(req, res, next) {
  try {
    const { sessionId, hintType } = req.body;
    if (!sessionId || !hintType) {
      return res.status(400).json({ error: 'sessionId and hintType are required' });
    }
    const result = await hintService.purchaseHint(req.user.userId, sessionId, hintType);
    res.json(result);
  } catch (err) {
    if (err.status === 402) {
      return res.status(402).json({
        error: err.message,
        ...err.details,
      });
    }
    next(err);
  }
}

async function revealLetter(req, res, next) {
  try {
    const { sessionId } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    const result = await hintService.revealLetter(req.user.userId, sessionId);
    res.json(result);
  } catch (err) {
    if (err.status === 402) {
      return res.status(402).json({
        error: err.message,
        ...err.details,
      });
    }
    next(err);
  }
}

async function getStats(req, res, next) {
  try {
    const stats = await hintService.getHintAnalytics(req.user.userId);
    res.json({ stats });
  } catch (err) {
    next(err);
  }
}

module.exports = { purchaseHint, revealLetter, getStats };
