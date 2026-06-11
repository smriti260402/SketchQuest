const os = require('os');
const healthService = require('./healthService');
const redisService = require('./redisService');

const latencySamples = [];
const MAX_SAMPLES = 200;

function recordLatency(ms) {
  latencySamples.push(ms);
  if (latencySamples.length > MAX_SAMPLES) latencySamples.shift();
}

function getLatencyStats() {
  if (latencySamples.length === 0) {
    return { avgMs: 0, p95Ms: 0, samples: 0 };
  }
  const sorted = [...latencySamples].sort((a, b) => a - b);
  const avg = sorted.reduce((s, v) => s + v, 0) / sorted.length;
  const p95Index = Math.floor(sorted.length * 0.95);
  return {
    avgMs: Math.round(avg),
    p95Ms: sorted[p95Index] || sorted[sorted.length - 1],
    samples: sorted.length,
  };
}

function getSystemMetrics() {
  const mem = process.memoryUsage();
  const totalMem = os.totalmem();
  const freeMem = os.freemem();
  return {
    cpuCount: os.cpus().length,
    loadAverage: os.loadavg(),
    memory: {
      rssMb: Math.round(mem.rss / 1024 / 1024),
      heapUsedMb: Math.round(mem.heapUsed / 1024 / 1024),
      heapTotalMb: Math.round(mem.heapTotal / 1024 / 1024),
      systemUsedPercent: Math.round(((totalMem - freeMem) / totalMem) * 100),
    },
    uptimeSeconds: Math.round(process.uptime()),
    nodeVersion: process.version,
  };
}

async function getSystemHealth() {
  const [health, latency] = await Promise.all([healthService.getHealth(), Promise.resolve(getLatencyStats())]);

  return {
    ...health,
    system: getSystemMetrics(),
    apiLatency: latency,
    redis: {
      status: health.redis,
      connected: redisService.isConnected(),
    },
  };
}

module.exports = { recordLatency, getLatencyStats, getSystemMetrics, getSystemHealth };
