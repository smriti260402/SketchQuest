const logger = require('../logger');
const { captureException } = require('../services/sentryService');

function errorHandler(err, req, res, _next) {
  const status = err.status || 500;
  const message = err.message || 'Internal server error';

  logger.error('API error', {
    message,
    status,
    path: req.originalUrl,
    method: req.method,
    userId: req.user?.userId || null,
    stack: err.stack,
  });

  if (status >= 500) {
    captureException(err, {
      userId: req.user?.userId,
      extra: { path: req.originalUrl, method: req.method },
    });
  }

  if (err.code === 'P2002') {
    return res.status(409).json({
      error: 'A record with this value already exists',
    });
  }

  res.status(status).json({ error: message });
}

module.exports = errorHandler;
