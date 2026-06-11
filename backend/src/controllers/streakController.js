const streakService = require('../services/streakService');

async function getStreak(req, res, next) {
  try {
    const streak = await streakService.getStreakInfo(req.user.userId);
    const calendar = await streakService.getCalendar(req.user.userId);
    res.json({ streak, calendar });
  } catch (err) {
    next(err);
  }
}

async function getRewards(req, res, next) {
  try {
    const data = await streakService.getStreakRewards(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function claim(req, res, next) {
  try {
    const { milestone } = req.body;
    if (!milestone) return res.status(400).json({ error: 'milestone is required' });
    const result = await streakService.claimStreakReward(req.user.userId, parseInt(milestone, 10));
    res.json(result);
  } catch (err) {
    next(err);
  }
}

module.exports = { getStreak, getRewards, claim };
