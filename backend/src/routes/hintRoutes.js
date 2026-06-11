const { Router } = require('express');
const hintController = require('../controllers/hintController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/stats', hintController.getStats);
router.post('/purchase', hintController.purchaseHint);
router.post('/reveal-letter', hintController.revealLetter);

module.exports = router;
