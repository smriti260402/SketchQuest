const userService = require('../services/userService');
const { AVATARS } = require('../constants/avatars');
const authService = require('../services/authService');

async function updateProfile(req, res, next) {
  try {
    const user = await userService.updateProfile(req.user.userId, req.body);
    res.json({ user: authService.formatMeResponse(user) });
  } catch (err) {
    next(err);
  }
}

async function completeOnboarding(req, res, next) {
  try {
    const user = await userService.completeOnboarding(req.user.userId, req.body);
    res.json({ user: authService.formatMeResponse(user) });
  } catch (err) {
    next(err);
  }
}

async function getSettings(req, res, next) {
  try {
    const settings = await userService.getSettings(req.user.userId);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const settings = await userService.updateSettings(req.user.userId, req.body);
    res.json({ settings });
  } catch (err) {
    next(err);
  }
}

async function changePassword(req, res, next) {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ error: 'Current and new password are required' });
    }
    if (newPassword.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    const result = await userService.changePassword(req.user.userId, {
      currentPassword,
      newPassword,
    });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function deleteAccount(req, res, next) {
  try {
    const { password } = req.body;
    if (!password) return res.status(400).json({ error: 'Password is required' });
    const result = await userService.deleteAccount(req.user.userId, { password });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

function listAvatars(_req, res) {
  res.json({ avatars: Object.values(AVATARS) });
}

module.exports = {
  updateProfile,
  completeOnboarding,
  getSettings,
  updateSettings,
  changePassword,
  deleteAccount,
  listAvatars,
};
