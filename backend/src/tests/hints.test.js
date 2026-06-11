const { describe, it } = require('node:test');
const assert = require('node:assert');
const { HINT_COSTS, HINT_PENALTIES } = require('../constants/hints');
const {
  calculateHintPenalties,
  buildLetterMask,
  MAX_LETTER_REVEALS,
} = require('../services/hintService');
const { calculateBaseScore, calculateScore } = require('../constants/game');

describe('hint costs', () => {
  it('defines correct coin and diamond costs', () => {
    assert.strictEqual(HINT_COSTS.FREE_HINT, 0);
    assert.strictEqual(HINT_COSTS.COIN_HINT_1, 50);
    assert.strictEqual(HINT_COSTS.COIN_HINT_2, 100);
    assert.strictEqual(HINT_COSTS.LETTER_REVEAL, 1);
  });

  it('defines score penalties', () => {
    assert.strictEqual(HINT_PENALTIES.COIN_HINT_1, 50);
    assert.strictEqual(HINT_PENALTIES.COIN_HINT_2, 100);
    assert.strictEqual(HINT_PENALTIES.LETTER_REVEAL, 75);
  });

  it('limits letter reveals to 3', () => {
    assert.strictEqual(MAX_LETTER_REVEALS, 3);
  });
});

describe('hint penalties', () => {
  it('sums penalties from hint usages', () => {
    const usages = [
      { hintType: 'COIN_HINT_1' },
      { hintType: 'LETTER_REVEAL' },
    ];
    const { total } = calculateHintPenalties(usages);
    assert.strictEqual(total, 50 + 75);
  });
});

describe('letter mask', () => {
  it('builds masked word from revealed positions', () => {
    const mask = buildLetterMask('bicycle', [
      { position: 0, letter: 'B' },
      { position: 2, letter: 'C' },
    ]);
    assert.strictEqual(mask, 'B _ C _ _ _ _');
  });
});

describe('score with hint penalties', () => {
  it('applies hint penalty to base score', () => {
    const base = calculateBaseScore(90, 30);
    assert.strictEqual(base, 960);
    assert.strictEqual(calculateScore(90, 30, 50), 910);
  });
});
