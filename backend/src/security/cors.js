const DEFAULT_ORIGINS = ['http://localhost:5173', 'http://127.0.0.1:5173'];

function getAllowedOrigins() {
  const env = process.env.ALLOWED_ORIGINS;
  if (!env) return DEFAULT_ORIGINS;
  return env
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean);
}

function createCorsOptions() {
  const allowed = getAllowedOrigins();
  return {
    origin(origin, callback) {
      if (!origin || allowed.includes(origin)) {
        callback(null, true);
        return;
      }
      callback(new Error(`CORS blocked for origin: ${origin}`));
    },
    credentials: true,
  };
}

module.exports = { getAllowedOrigins, createCorsOptions, DEFAULT_ORIGINS };
