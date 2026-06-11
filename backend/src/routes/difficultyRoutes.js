const { Router } = require('express');
const authMiddleware = require('../middlewares/auth');
const difficultyController = require('../controllers/difficultyController');

const router = Router();

router.use(authMiddleware);

router.get('/recommendation', difficultyController.recommendation);
router.get('/admin', difficultyController.adminAnalytics);

module.exports = router;
