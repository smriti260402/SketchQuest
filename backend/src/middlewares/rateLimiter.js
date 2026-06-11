const rateLimit = require('express-rate-limit');

function createLimiter({ windowMs, max, message }) {
  return rateLimit({
    windowMs,
    max,
    standardHeaders: true,
    legacyHeaders: false,
    message: { error: message || 'Too many requests, please try again later' },
  });
}

const loginLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 5,
  message: 'Too many login attempts. Try again in 1 minute.',
});

const registerLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 3,
  message: 'Too many registration attempts. Try again in 1 minute.',
});

const passwordResetLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 3,
  message: 'Too many password reset requests. Try again in 1 minute.',
});

const aiLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 30,
  message: 'Too many AI requests. Try again in 1 minute.',
});

const adminLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 60,
  message: 'Too many admin requests. Try again in 1 minute.',
});

const generalApiLimiter = createLimiter({
  windowMs: 60 * 1000,
  max: 120,
  message: 'Rate limit exceeded. Try again in 1 minute.',
});

module.exports = {
  loginLimiter,
  registerLimiter,
  passwordResetLimiter,
  aiLimiter,
  adminLimiter,
  generalApiLimiter,
  authLimiter: generalApiLimiter,
  strictAuthLimiter: loginLimiter,
};
