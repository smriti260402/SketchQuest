const { Router } = require('express');
const authenticate = require('../middlewares/auth');
const challengeController = require('../controllers/challengeController');
const { aiLimiter } = require('../middlewares/rateLimiter');

const router = Router();

router.use(authenticate);

router.get('/next', aiLimiter, challengeController.nextChallenge);

module.exports = router;
