const helmet = require('helmet');

function createHelmetMiddleware() {
  return helmet({
    contentSecurityPolicy:
      process.env.NODE_ENV === 'production'
        ? {
            directives: {
              defaultSrc: ["'self'"],
              scriptSrc: ["'self'"],
              styleSrc: ["'self'", "'unsafe-inline'"],
              imgSrc: ["'self'", 'data:', 'https:'],
              connectSrc: ["'self'", 'https:'],
            },
          }
        : false,
    crossOriginEmbedderPolicy: false,
  });
}

module.exports = { createHelmetMiddleware };
