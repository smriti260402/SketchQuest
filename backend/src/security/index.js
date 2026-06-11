const { hashPassword, verifyPassword, SALT_ROUNDS } = require('./password');
const { getAllowedOrigins, createCorsOptions } = require('./cors');
const { createHelmetMiddleware } = require('./helmet');

module.exports = {
  hashPassword,
  verifyPassword,
  SALT_ROUNDS,
  getAllowedOrigins,
  createCorsOptions,
  createHelmetMiddleware,
};
