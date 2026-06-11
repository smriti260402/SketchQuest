const dailyChallengeService = require('../services/dailyChallengeService');

async function getToday(req, res, next) {
  try {
    const data = await dailyChallengeService.getTodayForUser(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function start(req, res, next) {
  try {
    const data = await dailyChallengeService.startChallenge(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function complete(req, res, next) {
  try {
    const { sessionId, drawing, timeRemaining } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    const result = await dailyChallengeService.completeChallenge(req.user.userId, {
      sessionId,
      drawing,
      timeRemaining,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function claimReward(req, res, next) {
  try {
    const result = await dailyChallengeService.claimReward(req.user.userId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function history(req, res, next) {
  try {
    const limit = parseInt(req.query.limit, 10) || 30;
    const history = await dailyChallengeService.getHistory(req.user.userId, limit);
    res.json({ history });
  } catch (err) {
    next(err);
  }
}

module.exports = { getToday, start, complete, claimReward, history };
