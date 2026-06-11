const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
  getDifficultyConfig,
  calculateScore,
} = require('../constants/game');

describe('game constants', () => {
  it('returns correct time limits', () => {
    assert.strictEqual(getDifficultyConfig('easy').timeLimit, 120);
    assert.strictEqual(getDifficultyConfig('expert').timeLimit, 45);
  });

  it('returns pass thresholds', () => {
    assert.strictEqual(getDifficultyConfig('medium').passThreshold, 75);
    assert.strictEqual(getDifficultyConfig('hard').passThreshold, 85);
  });

  it('calculates score from formula with hint penalty', () => {
    const score = calculateScore(87, 30, 50);
    assert.strictEqual(score, 87 * 10 + 30 * 2 - 50);
  });

  it('score never goes below zero', () => {
    assert.strictEqual(calculateScore(5, 0, 200), 0);
  });
});
