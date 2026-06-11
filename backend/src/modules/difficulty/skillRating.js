const { TIER_ORDER } = require('./challengePools');

function skillTierFromAccuracy(accuracy) {
  if (accuracy < 60) return 'beginner';
  if (accuracy < 75) return 'intermediate';
  if (accuracy < 90) return 'advanced';
  return 'expert';
}

function calculateSkillScore({ averageAccuracy, winRate, averageHintsUsed, averageCompletionTime }) {
  const accuracyScore = averageAccuracy * 0.5;
  const winScore = winRate * 100 * 0.3;
  const hintPenalty = Math.min(20, averageHintsUsed * 8);
  const speedBonus = averageCompletionTime > 0 && averageCompletionTime < 45 ? 10 : 0;
  return Math.round(Math.min(100, Math.max(0, accuracyScore + winScore - hintPenalty + speedBonus)));
}

function recommendDifficulty({
  playerLevel = 1,
  averageAccuracy = 75,
  winRate = 0.75,
  averageHintsUsed = 0,
  averageCompletionTime = 60,
  currentDifficulty = 'intermediate',
}) {
  let idx = TIER_ORDER.indexOf(skillTierFromAccuracy(averageAccuracy));
  if (idx < 0) idx = TIER_ORDER.indexOf('intermediate');

  const levelBase = playerLevel <= 25 ? 0 : playerLevel <= 75 ? 1 : playerLevel <= 150 ? 2 : 3;
  idx = Math.round((idx + levelBase) / 2);

  if (winRate > 0.8 && averageAccuracy > 85 && averageHintsUsed < 1 && averageCompletionTime < 50) {
    idx = Math.min(idx + 1, TIER_ORDER.length - 1);
  } else if (winRate < 0.4 || averageAccuracy < 60 || averageHintsUsed > 2) {
    idx = Math.max(idx - 1, 0);
  }

  const recommended = TIER_ORDER[idx];

  return {
    recommendedDifficulty: recommended,
    currentDifficulty: currentDifficulty || recommended,
    skillScore: calculateSkillScore({ averageAccuracy, winRate, averageHintsUsed, averageCompletionTime }),
    skillTier: skillTierFromAccuracy(averageAccuracy),
  };
}

module.exports = {
  skillTierFromAccuracy,
  calculateSkillScore,
  recommendDifficulty,
};
