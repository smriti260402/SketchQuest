const authService = require('../services/authService');

async function register(req, res, next) {
  try {
    const { username, email, password } = req.body;
    const result = await authService.register({
      username: username.trim(),
      email: email.trim(),
      password,
    });

    res.status(201).json({
      user: authService.formatMeResponse(result.user),
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const result = await authService.login({ email, password });
    res.json({
      user: authService.formatMeResponse(result.user),
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

async function refresh(req, res, next) {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      return res.status(400).json({ error: 'Refresh token is required' });
    }

    const result = await authService.refresh(refreshToken);
    res.json({
      user: authService.formatMeResponse(result.user),
      accessToken: result.accessToken,
      refreshToken: result.refreshToken,
    });
  } catch (err) {
    next(err);
  }
}

async function logout(req, res, next) {
  try {
    const { refreshToken } = req.body;
    const result = await authService.logout(refreshToken);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function me(req, res, next) {
  try {
    const economyService = require('../services/economyService');
    const user = await authService.getUserById(req.user.userId);
    const wallet = await economyService.getWallet(req.user.userId);
    const stats = await require('../services/userService').getProfileStats(req.user.userId);
    res.json({
      user: authService.formatMeResponse(user, wallet),
      settings: user.settings,
      stats,
      economy: wallet,
      progress: wallet,
    });
  } catch (err) {
    next(err);
  }
}

async function forgotPassword(req, res, next) {
  try {
    const { email } = req.body;
    if (!email) return res.status(400).json({ error: 'Email is required' });
    const result = await authService.forgotPassword(email);
    res.json(result);
  } catch (err) {
    next(err);
  }
}

async function resetPassword(req, res, next) {
  try {
    const { token, password } = req.body;
    if (!token || !password) {
      return res.status(400).json({ error: 'Token and password are required' });
    }
    if (password.length < 8) {
      return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }
    const result = await authService.resetPassword({ token, password });
    res.json(result);
  } catch (err) {
    next(err);
  }
}

function googleConfig(_req, res) {
  res.json(authService.getGoogleOAuthPlaceholder());
}

async function googleAuth(req, res, next) {
  try {
    await authService.googleOAuthPlaceholder(req.body);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  register,
  login,
  refresh,
  logout,
  me,
  forgotPassword,
  resetPassword,
  googleConfig,
  googleAuth,
};
