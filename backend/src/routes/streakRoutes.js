const { Router } = require('express');
const streakController = require('../controllers/streakController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', streakController.getStreak);
router.get('/rewards', streakController.getRewards);
router.post('/claim', streakController.claim);

module.exports = router;
