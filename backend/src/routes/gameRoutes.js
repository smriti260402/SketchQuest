const { Router } = require('express');
const gameController = require('../controllers/gameController');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const { aiLimiter } = require('../middlewares/rateLimiter');
const {
  startSessionSchema,
  submitDrawingSchema,
  timeoutSchema,
  generateChallengeSchema,
} = require('../validation/gameSchemas');

const router = Router();

router.use(authenticate);

router.get('/stats', gameController.stats);
router.get('/challenge/:levelId', gameController.getChallenge);
router.post('/challenge', aiLimiter, validate(generateChallengeSchema), gameController.generateChallenge);
router.post('/start', validate(startSessionSchema), gameController.startSession);
router.post('/submit', aiLimiter, validate(submitDrawingSchema), gameController.submit);
router.post('/timeout', validate(timeoutSchema), gameController.timeout);
router.get('/ai/admin', gameController.aiAdmin);
router.get('/recognition/admin', gameController.recognitionAdmin);

module.exports = router;
