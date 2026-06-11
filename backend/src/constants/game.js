const DIFFICULTY_CONFIG = {
  easy: { label: 'Easy', timeLimit: 120, passThreshold: 60, color: '#22C55E' },
  medium: { label: 'Medium', timeLimit: 90, passThreshold: 75, color: '#3B82F6' },
  hard: { label: 'Hard', timeLimit: 60, passThreshold: 85, color: '#F97316' },
  expert: { label: 'Expert', timeLimit: 45, passThreshold: 90, color: '#EF4444' },
};

const DIFFICULTY_ALIASES = {
  beginner: 'easy',
  intermediate: 'medium',
  advanced: 'hard',
};

function normalizeDifficulty(difficulty) {
  const d = difficulty?.toLowerCase() || 'easy';
  return DIFFICULTY_ALIASES[d] || d;
}

function getDifficultyConfig(difficulty) {
  const key = normalizeDifficulty(difficulty);
  return DIFFICULTY_CONFIG[key] || DIFFICULTY_CONFIG.easy;
}

function calculateBaseScore(confidence, timeRemaining) {
  return Math.round(confidence * 10 + timeRemaining * 2);
}

function calculateScore(confidence, timeRemaining, hintPenalty = 0) {
  return Math.max(0, Math.round(calculateBaseScore(confidence, timeRemaining) - hintPenalty));
}

function mockConfidence() {
  return Math.floor(Math.random() * 51) + 50;
}

module.exports = {
  DIFFICULTY_CONFIG,
  DIFFICULTY_ALIASES,
  normalizeDifficulty,
  getDifficultyConfig,
  calculateBaseScore,
  calculateScore,
  mockConfidence,
};
