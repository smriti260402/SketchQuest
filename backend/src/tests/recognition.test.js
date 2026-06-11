const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
  wordsMatch,
  getPassThreshold,
  evaluateLocally,
} = require('../constants/recognition');
const { normalizeDifficulty, getDifficultyConfig } = require('../constants/game');

describe('recognition constants', () => {
  it('matches exact words', () => {
    assert.strictEqual(wordsMatch('bicycle', 'bicycle'), true);
  });

  it('matches synonyms', () => {
    assert.strictEqual(wordsMatch('bicycle', 'bike'), true);
    assert.strictEqual(wordsMatch('phone', 'cellphone'), true);
    assert.strictEqual(wordsMatch('car', 'automobile'), true);
    assert.strictEqual(wordsMatch('plane', 'airplane'), true);
  });

  it('rejects unrelated words', () => {
    assert.strictEqual(wordsMatch('bicycle', 'tree'), false);
  });

  it('returns pass thresholds by difficulty', () => {
    assert.strictEqual(getPassThreshold('beginner'), 60);
    assert.strictEqual(getPassThreshold('intermediate'), 75);
    assert.strictEqual(getPassThreshold('advanced'), 85);
    assert.strictEqual(getPassThreshold('expert'), 90);
  });

  it('normalizes difficulty aliases', () => {
    assert.strictEqual(normalizeDifficulty('beginner'), 'easy');
    assert.strictEqual(normalizeDifficulty('intermediate'), 'medium');
    assert.strictEqual(getDifficultyConfig('beginner').passThreshold, 60);
  });

  it('evaluateLocally returns valid structure', () => {
    const result = evaluateLocally('bicycle', 'medium');
    assert.ok(result.prediction);
    assert.ok(result.confidence >= 0 && result.confidence <= 1);
    assert.ok(typeof result.passed === 'boolean');
    assert.ok(result.score >= 0);
    assert.ok(Array.isArray(result.topPredictions));
  });
});
