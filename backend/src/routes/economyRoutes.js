const { Router } = require('express');
const economyController = require('../controllers/economyController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/wallet', economyController.getWallet);
router.get('/transactions', economyController.getTransactions);

module.exports = router;
