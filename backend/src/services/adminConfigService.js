const prisma = require('../utils/prisma');

const DEFAULT_CONFIGS = [
  { key: 'level_completion_xp_easy', value: '100', description: 'XP reward for easy level completion' },
  { key: 'level_completion_xp_medium', value: '150', description: 'XP reward for medium level completion' },
  { key: 'level_completion_xp_hard', value: '250', description: 'XP reward for hard level completion' },
  { key: 'level_completion_xp_expert', value: '400', description: 'XP reward for expert level completion' },
  { key: 'daily_challenge_coins', value: '200', description: 'Daily challenge coin reward' },
  { key: 'daily_challenge_diamonds', value: '5', description: 'Daily challenge diamond reward' },
  { key: 'daily_challenge_xp', value: '100', description: 'Daily challenge XP reward' },
  { key: 'streak_7_coins', value: '500', description: '7-day streak milestone coins' },
  { key: 'streak_30_coins', value: '1000', description: '30-day streak milestone coins' },
  { key: 'achievement_default_coins', value: '50', description: 'Default achievement coin reward' },
];

async function ensureDefaults() {
  for (const cfg of DEFAULT_CONFIGS) {
    await prisma.gameConfiguration.upsert({
      where: { key: cfg.key },
      create: cfg,
      update: {},
    });
  }
}

async function listConfigs() {
  await ensureDefaults();
  return prisma.gameConfiguration.findMany({ orderBy: { key: 'asc' } });
}

async function updateConfig(key, value) {
  return prisma.gameConfiguration.update({
    where: { key },
    data: { value: String(value) },
  });
}

module.exports = { listConfigs, updateConfig, ensureDefaults, DEFAULT_CONFIGS };
