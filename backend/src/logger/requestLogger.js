const logger = require('./index');

function requestLogger(req, res, next) {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    const meta = {
      method: req.method,
      path: req.originalUrl,
      status: res.statusCode,
      durationMs: duration,
      userId: req.user?.userId || null,
      ip: req.ip,
    };

    if (res.statusCode >= 500) {
      logger.error('Request failed', meta);
    } else if (res.statusCode >= 400) {
      logger.warn('Request client error', meta);
    } else {
      logger.info('Request completed', meta);
    }
  });

  next();
}

module.exports = requestLogger;
