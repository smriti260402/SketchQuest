const { Router } = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middlewares/auth');
const validate = require('../middlewares/validate');
const {
  updateProfileSchema,
  changePasswordSchema,
  updateSettingsSchema,
  deleteAccountSchema,
} = require('../validation/userSchemas');

const router = Router();

router.use(authenticate);

router.get('/avatars', userController.listAvatars);
router.patch('/me', validate(updateProfileSchema), userController.updateProfile);
router.post('/me/onboarding', userController.completeOnboarding);
router.get('/me/settings', userController.getSettings);
router.patch('/me/settings', validate(updateSettingsSchema), userController.updateSettings);
router.post('/me/change-password', validate(changePasswordSchema), userController.changePassword);
router.delete('/me', validate(deleteAccountSchema), userController.deleteAccount);

module.exports = router;
