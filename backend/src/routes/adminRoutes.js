const { Router } = require('express');
const adminMiddleware = require('../middlewares/adminAuth');
const adminController = require('../controllers/adminController');
const validate = require('../middlewares/validate');
const { adminLimiter } = require('../middlewares/rateLimiter');
const { listUsersSchema, createChallengeSchema } = require('../validation/adminSchemas');

const router = Router();

router.use(adminMiddleware);
router.use(adminLimiter);

router.get('/dashboard', adminController.dashboard);
router.get('/analytics', adminController.analyticsOverview);
router.get('/analytics/ai', adminController.aiAnalytics);
router.get('/analytics/retention', adminController.retentionAnalytics);
router.get('/reports/export', adminController.exportReport);

router.get('/system-health', adminController.systemHealth);
router.get('/production-checklist', adminController.productionChecklist);

router.get('/users', validate(listUsersSchema), adminController.listUsers);
router.get('/users/:userId', adminController.getUser);
router.post('/users/:userId/suspend', adminController.suspendUser);
router.post('/users/:userId/reactivate', adminController.reactivateUser);
router.delete('/users/:userId', adminController.deleteUser);

router.get('/challenges', adminController.listChallenges);
router.post('/challenges', validate(createChallengeSchema), adminController.createChallenge);
router.put('/challenges/:id', adminController.updateChallenge);
router.post('/challenges/:id/disable', adminController.disableChallenge);
router.delete('/challenges/:id', adminController.deleteChallenge);

router.get('/worlds', adminController.listWorlds);
router.get('/levels', adminController.listLevels);
router.put('/levels/:id', adminController.updateLevel);

router.get('/configs', adminController.listConfigs);
router.put('/configs/:key', adminController.updateConfig);

module.exports = router;
