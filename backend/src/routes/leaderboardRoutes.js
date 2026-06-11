const { Router } = require('express');
const leaderboardController = require('../controllers/leaderboardController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/xp', leaderboardController.xp);
router.get('/level', leaderboardController.level);
router.get('/coins', leaderboardController.coins);
router.get('/accuracy', leaderboardController.accuracy);

router.get('/friends/xp', leaderboardController.friendsXp);
router.get('/friends/level', leaderboardController.friendsLevel);
router.get('/friends/coins', leaderboardController.friendsCoins);
router.get('/friends/accuracy', leaderboardController.friendsAccuracy);

router.get('/weekly', leaderboardController.weekly);
router.get('/monthly', leaderboardController.monthly);
router.get('/rank-history', leaderboardController.rankHistory);
router.get('/me', leaderboardController.me);
router.get('/widget', leaderboardController.widget);
router.get('/search', leaderboardController.search);
router.get('/hall-of-fame', leaderboardController.hallOfFame);
router.get('/player/:userId', leaderboardController.playerProfile);

module.exports = router;
