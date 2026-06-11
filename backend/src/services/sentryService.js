const Sentry = require('@sentry/node');

let initialized = false;

function initSentry() {
  const dsn = process.env.SENTRY_DSN;
  if (!dsn || initialized) return false;

  Sentry.init({
    dsn,
    environment: process.env.NODE_ENV || 'development',
    tracesSampleRate: process.env.NODE_ENV === 'production' ? 0.2 : 1.0,
  });
  initialized = true;
  return true;
}

function isEnabled() {
  return initialized && Boolean(process.env.SENTRY_DSN);
}

function captureException(err, context = {}) {
  if (!isEnabled()) return;
  Sentry.withScope((scope) => {
    if (context.userId) scope.setUser({ id: context.userId });
    if (context.extra) scope.setExtras(context.extra);
    Sentry.captureException(err);
  });
}

function captureMessage(message, level = 'info') {
  if (!isEnabled()) return;
  Sentry.captureMessage(message, level);
}

module.exports = { initSentry, isEnabled, captureException, captureMessage, Sentry };
