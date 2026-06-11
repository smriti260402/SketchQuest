const difficultyService = require('../services/difficultyService');

async function recommendation(req, res, next) {
  try {
    const data = await difficultyService.getRecommendation(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function adminAnalytics(req, res, next) {
  try {
    const data = await difficultyService.getAdaptiveAnalytics();
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { recommendation, adminAnalytics };
