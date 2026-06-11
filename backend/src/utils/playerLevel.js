/** Cumulative XP thresholds per player level */
function xpRequiredForLevel(level) {
  if (level <= 1) return 0;
  const fixed = { 2: 500, 3: 1000, 4: 1700, 5: 2500 };
  if (fixed[level]) return fixed[level];

  let total = 2500;
  let increment = 900;
  for (let l = 6; l <= level; l++) {
    total += increment;
    increment += 200;
  }
  return total;
}

function calculatePlayerLevel(totalXP) {
  let level = 1;
  while (xpRequiredForLevel(level + 1) <= totalXP) {
    level++;
  }

  const currentThreshold = xpRequiredForLevel(level);
  const nextThreshold = xpRequiredForLevel(level + 1);
  const xpInLevel = totalXP - currentThreshold;
  const xpNeeded = nextThreshold - currentThreshold;
  const progress = xpNeeded > 0 ? Math.min(100, Math.round((xpInLevel / xpNeeded) * 100)) : 100;

  return {
    level,
    currentXP: totalXP,
    xpInLevel,
    nextLevelXP: nextThreshold,
    xpNeeded,
    progress,
  };
}

module.exports = { xpRequiredForLevel, calculatePlayerLevel };
