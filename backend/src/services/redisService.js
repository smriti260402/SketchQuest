const { createClient } = require('redis');
const logger = require('../logger');

let client = null;
let connected = false;

async function connectRedis() {
  const url = process.env.REDIS_URL;
  if (!url) {
    logger.info('REDIS_URL not set — using in-memory cache fallback');
    return null;
  }

  if (client) return client;

  client = createClient({ url });
  client.on('error', (err) => {
    connected = false;
    logger.error('Redis error', { message: err.message });
  });
  client.on('connect', () => {
    connected = true;
    logger.info('Redis connected');
  });

  try {
    await client.connect();
    connected = true;
    return client;
  } catch (err) {
    logger.warn('Redis connection failed — using in-memory fallback', { message: err.message });
    client = null;
    connected = false;
    return null;
  }
}

async function getClient() {
  if (!client && process.env.REDIS_URL) {
    await connectRedis();
  }
  return client;
}

function isConnected() {
  return connected && client?.isOpen;
}

async function ping() {
  const c = await getClient();
  if (!c?.isOpen) return false;
  try {
    const result = await c.ping();
    return result === 'PONG';
  } catch {
    return false;
  }
}

async function disconnect() {
  if (client?.isOpen) {
    await client.quit();
  }
  client = null;
  connected = false;
}

module.exports = { connectRedis, getClient, isConnected, ping, disconnect };
