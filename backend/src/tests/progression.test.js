const { describe, it } = require('node:test');
const assert = require('node:assert');
const { WORLD_UNLOCK_MIN, LEVELS_PER_WORLD, isPerfectScore } = require('../constants/progression');

describe('progression constants', () => {
  it('requires 80% completion to unlock next world', () => {
    assert.strictEqual(WORLD_UNLOCK_MIN, 16);
    assert.strictEqual(LEVELS_PER_WORLD, 20);
  });

  it('detects perfect scores', () => {
    assert.strictEqual(isPerfectScore({ score: 500, hintsUsed: 0, confidence: 95 }), true);
    assert.strictEqual(isPerfectScore({ score: 800, hintsUsed: 2, confidence: 70 }), true);
    assert.strictEqual(isPerfectScore({ score: 400, hintsUsed: 1, confidence: 80 }), false);
  });
});
