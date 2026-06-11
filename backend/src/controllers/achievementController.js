const achievementService = require('../services/achievementService');

async function list(req, res, next) {
  try {
    const achievements = await achievementService.getAllAchievements();
    res.json({ achievements });
  } catch (err) {
    next(err);
  }
}

async function userAchievements(req, res, next) {
  try {
    const grouped = await achievementService.getUserAchievements(req.user.userId);
    res.json({ achievements: grouped });
  } catch (err) {
    next(err);
  }
}

async function progress(req, res, next) {
  try {
    const stats = await achievementService.getProgress(req.user.userId);
    const widget = await achievementService.getWidget(req.user.userId);
    res.json({ stats, widget });
  } catch (err) {
    next(err);
  }
}

async function claim(req, res, next) {
  try {
    const { achievementId } = req.params;
    const result = await achievementService.claimReward(req.user.userId, achievementId);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { list, userAchievements, progress, claim };
