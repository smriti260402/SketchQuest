const { Router } = require('express');
const worldController = require('../controllers/worldController');
const authMiddleware = require('../middlewares/auth');

const router = Router();

router.use(authMiddleware);

router.get('/', worldController.listWorlds);
router.get('/progress', worldController.getProgress);
router.get('/continue', worldController.getContinue);
router.get('/:worldId', worldController.getWorld);

module.exports = router;
