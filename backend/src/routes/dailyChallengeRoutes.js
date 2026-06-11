const { Router } = require('express');
const dailyChallengeController = require('../controllers/dailyChallengeController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/today', dailyChallengeController.getToday);
router.post('/start', dailyChallengeController.start);
router.post('/complete', dailyChallengeController.complete);
router.post('/claim-reward', dailyChallengeController.claimReward);
router.get('/history', dailyChallengeController.history);

module.exports = router;
