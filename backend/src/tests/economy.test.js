const { describe, it } = require('node:test');
const assert = require('node:assert');
const { calculatePlayerLevel } = require('../utils/playerLevel');
const { calculateLevelRewards } = require('../services/economyService');

describe('player level calculation', () => {
  it('starts at level 1 with 0 XP', () => {
    const r = calculatePlayerLevel(0);
    assert.strictEqual(r.level, 1);
    assert.strictEqual(r.nextLevelXP, 500);
  });

  it('reaches level 2 at 500 XP', () => {
    assert.strictEqual(calculatePlayerLevel(500).level, 2);
  });

  it('reaches level 5 at 2500 XP', () => {
    const r = calculatePlayerLevel(2200);
    assert.strictEqual(r.level, 4);
    assert.strictEqual(calculatePlayerLevel(2500).level, 5);
  });

  it('calculates progress percentage', () => {
    const r = calculatePlayerLevel(2200);
    assert.ok(r.progress > 0 && r.progress < 100);
  });
});

describe('level rewards', () => {
  it('awards base XP and coins by difficulty', () => {
    const r = calculateLevelRewards('easy', { confidence: 70, hintsUsed: 1, isFirstAttempt: false });
    assert.strictEqual(r.baseXp, 100);
    assert.strictEqual(r.baseCoins, 50);
  });

  it('applies performance and hint bonuses', () => {
    const r = calculateLevelRewards('hard', { confidence: 95, hintsUsed: 0, isFirstAttempt: true });
    assert.strictEqual(r.totalXp, 250 + 50 + 25);
    assert.strictEqual(r.totalCoins, 100 + 25 + 20);
  });
});
