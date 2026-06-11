const { Router } = require('express');
const achievementController = require('../controllers/achievementController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.get('/', achievementController.list);

router.use(authMiddleware);
router.get('/user', achievementController.userAchievements);
router.get('/progress', achievementController.progress);
router.post('/claim/:achievementId', achievementController.claim);

module.exports = router;
