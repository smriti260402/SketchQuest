const leaderboardService = require('../services/leaderboardService');

async function xp(req, res, next) {
  try {
    await leaderboardService.trackAnalytics(req.user.userId, 'VIEW_GLOBAL', { category: 'XP' });
    const data = await leaderboardService.getGlobalLeaderboard('XP', req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function level(req, res, next) {
  try {
    await leaderboardService.trackAnalytics(req.user.userId, 'VIEW_GLOBAL', { category: 'LEVEL' });
    const data = await leaderboardService.getGlobalLeaderboard('LEVEL', req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function coins(req, res, next) {
  try {
    await leaderboardService.trackAnalytics(req.user.userId, 'VIEW_GLOBAL', { category: 'COINS' });
    const data = await leaderboardService.getGlobalLeaderboard('COINS', req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function accuracy(req, res, next) {
  try {
    await leaderboardService.trackAnalytics(req.user.userId, 'VIEW_GLOBAL', { category: 'ACCURACY' });
    const data = await leaderboardService.getGlobalLeaderboard('ACCURACY', req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function friendsXp(req, res, next) {
  try {
    await leaderboardService.trackAnalytics(req.user.userId, 'VIEW_FRIENDS', { category: 'XP' });
    const data = await leaderboardService.getFriendsLeaderboard(req.user.userId, 'XP');
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function friendsLevel(req, res, next) {
  try {
    const data = await leaderboardService.getFriendsLeaderboard(req.user.userId, 'LEVEL');
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function friendsCoins(req, res, next) {
  try {
    const data = await leaderboardService.getFriendsLeaderboard(req.user.userId, 'COINS');
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function friendsAccuracy(req, res, next) {
  try {
    const data = await leaderboardService.getFriendsLeaderboard(req.user.userId, 'ACCURACY');
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function weekly(req, res, next) {
  try {
    const data = await leaderboardService.getWeeklyLeaderboard(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function monthly(req, res, next) {
  try {
    const data = await leaderboardService.getMonthlyLeaderboard(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function rankHistory(req, res, next) {
  try {
    const history = await leaderboardService.getRankHistory(req.user.userId);
    res.json({ history });
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const data = await leaderboardService.getMyRanks(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function widget(req, res, next) {
  try {
    const data = await leaderboardService.getDashboardWidget(req.user.userId);
    res.json(data);
  } catch (err) {
    next(err);
  }
}

async function search(req, res, next) {
  try {
    const { q } = req.query;
    const result = await leaderboardService.searchPlayer(q, req.user.userId);
    res.json({ result });
  } catch (err) {
    next(err);
  }
}

async function playerProfile(req, res, next) {
  try {
    await leaderboardService.trackAnalytics(req.user.userId, 'CLICK_PROFILE', {
      profileUserId: req.params.userId,
    });
    const profile = await leaderboardService.getPlayerProfile(req.params.userId);
    if (!profile) {
      const err = new Error('Player not found');
      err.status = 404;
      throw err;
    }
    res.json({ profile });
  } catch (err) {
    next(err);
  }
}

async function hallOfFame(req, res, next) {
  try {
    const records = await leaderboardService.getHallOfFame();
    res.json({ records });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  xp,
  level,
  coins,
  accuracy,
  friendsXp,
  friendsLevel,
  friendsCoins,
  friendsAccuracy,
  weekly,
  monthly,
  rankHistory,
  me,
  widget,
  search,
  playerProfile,
  hallOfFame,
};
