const worldService = require('../services/worldService');
const progressService = require('../services/progressService');

async function listWorlds(req, res, next) {
  try {
    const worlds = await worldService.getWorldsForUser(req.user.userId);
    res.json({ worlds });
  } catch (err) {
    next(err);
  }
}

async function getWorld(req, res, next) {
  try {
    const world = await worldService.getWorldDetail(req.user.userId, req.params.worldId);
    res.json({ world });
  } catch (err) {
    next(err);
  }
}

async function getProgress(req, res, next) {
  try {
    const stats = await progressService.getOverallStats(req.user.userId);
    res.json(stats);
  } catch (err) {
    next(err);
  }
}

async function getContinue(req, res, next) {
  try {
    const adventure = await progressService.getContinueAdventure(req.user.userId);
    res.json(adventure);
  } catch (err) {
    next(err);
  }
}

module.exports = { listWorlds, getWorld, getProgress, getContinue };
