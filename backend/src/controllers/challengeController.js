const challengeSelectionService = require('../services/challengeSelectionService');

async function nextChallenge(req, res, next) {
  try {
    const data = await challengeSelectionService.getNextChallenge(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

module.exports = { nextChallenge };
