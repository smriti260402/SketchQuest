const gameService = require('../services/gameService');
const aiChallengeService = require('../services/aiChallengeService');
const recognitionService = require('../services/recognitionService');

async function getChallenge(req, res, next) {
  try {
    const challenge = await gameService.getChallenge(req.params.levelId);
    res.json(challenge);
  } catch (err) {
    next(err);
  }
}

async function startSession(req, res, next) {
  try {
    const { levelId } = req.body;
    if (!levelId) return res.status(400).json({ error: 'levelId is required' });
    const data = await gameService.startSession(req.user.userId, levelId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function submit(req, res, next) {
  try {
    const { sessionId, drawing, timeRemaining } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    const result = await gameService.submitDrawing(req.user.userId, {
      sessionId,
      drawing,
      timeRemaining,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function timeout(req, res, next) {
  try {
    const { sessionId, timeTaken } = req.body;
    if (!sessionId) return res.status(400).json({ error: 'sessionId is required' });
    const result = await gameService.failSession(req.user.userId, { sessionId, timeTaken });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function stats(req, res, next) {
  try {
    const data = await gameService.getDashboardStats(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function generateChallenge(req, res, next) {
  try {
    const { levelId } = req.body;
    if (!levelId) return res.status(400).json({ error: 'levelId is required' });
    const challenge = await gameService.generateChallenge(req.user.userId, levelId);
    res.json(challenge);
  } catch (err) {
    next(err);
  }
}

async function aiAdmin(req, res, next) {
  try {
    const analytics = await aiChallengeService.getAdminAnalytics();
    res.json(analytics);
  } catch (err) {
    next(err);
  }
}

async function recognitionAdmin(req, res, next) {
  try {
    const analytics = await recognitionService.getRecognitionAnalytics();
    res.json(analytics);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getChallenge,
  startSession,
  submit,
  timeout,
  stats,
  generateChallenge,
  aiAdmin,
  recognitionAdmin,
};
