const { describe, it } = require('node:test');
const assert = require('node:assert');
const { ACHIEVEMENTS } = require('../constants/achievements');
const { formatAchievement } = require('../services/achievementService');

describe('achievement definitions', () => {
  it('defines 12 achievements across 4 categories', () => {
    assert.strictEqual(ACHIEVEMENTS.length, 12);
    const categories = new Set(ACHIEVEMENTS.map((a) => a.category));
    assert.strictEqual(categories.size, 4);
  });

  it('marks rare achievements', () => {
    const rare = ACHIEVEMENTS.filter((a) => a.isRare);
    assert.ok(rare.length >= 4);
    assert.ok(rare.some((a) => a.slug === 'sketch-champion'));
  });

  it('first victory requires 1 level', () => {
    const first = ACHIEVEMENTS.find((a) => a.slug === 'first-victory');
    assert.strictEqual(first.requirementValue, 1);
    assert.strictEqual(first.rewardCoins, 100);
  });
});

describe('achievement formatting', () => {
  const sample = ACHIEVEMENTS[0];

  it('formats locked state', () => {
    const f = formatAchievement(
      { ...sample, id: '1', category: sample.category },
      null
    );
    assert.strictEqual(f.status, 'locked');
    assert.strictEqual(f.progress, 0);
  });

  it('formats completed state', () => {
    const f = formatAchievement(
      { ...sample, id: '1', category: sample.category, requirementValue: 10 },
      { progress: 10, completed: true, rewardClaimed: false }
    );
    assert.strictEqual(f.status, 'completed');
    assert.strictEqual(f.progressPercent, 100);
  });
});
