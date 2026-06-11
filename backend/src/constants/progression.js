const LEVELS_PER_WORLD = 20;
const WORLD_UNLOCK_RATIO = 0.8;
const WORLD_UNLOCK_MIN = Math.ceil(LEVELS_PER_WORLD * WORLD_UNLOCK_RATIO);

const WORLD_THEMES = {
  1: { emoji: '🌿', gradient: 'from-green-500/30 to-emerald-600/20', art: ['🌲', '🌸', '🦌', '⛰️', '☀️'] },
  2: { emoji: '🏙️', gradient: 'from-blue-500/30 to-slate-600/20', art: ['🏢', '🛣️', '🚗', '🚦', '🏪'] },
  3: { emoji: '🤖', gradient: 'from-cyan-500/30 to-indigo-600/20', art: ['💻', '🤖', '📷', '📱', '🛸'] },
  4: { emoji: '🚀', gradient: 'from-purple-500/30 to-violet-600/20', art: ['🚀', '🪐', '🛰️', '👨‍🚀', '🌌'] },
};

function getDifficultyForLevel(levelNumber) {
  if (levelNumber <= 20) return 'easy';
  if (levelNumber <= 40) return 'medium';
  if (levelNumber <= 60) return 'hard';
  return 'expert';
}

function isPerfectScore({ score, hintsUsed, confidence }) {
  return (hintsUsed === 0 && confidence >= 90) || score >= 750;
}

module.exports = {
  LEVELS_PER_WORLD,
  WORLD_UNLOCK_MIN,
  WORLD_THEMES,
  getDifficultyForLevel,
  isPerfectScore,
};
