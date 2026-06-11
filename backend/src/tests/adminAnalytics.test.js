const { describe, it } = require('node:test');
const assert = require('node:assert');
const { toCsv } = require('../services/adminReportService');
const {
  calculateTimeBonus,
  calculateHintBonus,
  calculateEvaluationScore,
} = require('../modules/evaluation/scoring');

describe('admin reports', () => {
  it('exports CSV with headers', () => {
    const csv = toCsv(
      [{ id: '1', name: 'test' }],
      ['id', 'name']
    );
    assert.ok(csv.includes('id,name'));
    assert.ok(csv.includes('"1"'));
  });
});

describe('analytics scoring helpers', () => {
  it('calculates evaluation score components', () => {
    const s = calculateEvaluationScore({
      confidence: 0.88,
      timeTaken: 36,
      timeLimit: 90,
      hintsUsed: 0,
      passed: true,
    });
    assert.strictEqual(s.finalScore, 1130);
  });

  it('time and hint bonuses match spec tiers', () => {
    assert.strictEqual(calculateTimeBonus(15), 200);
    assert.strictEqual(calculateHintBonus(0), 100);
    assert.strictEqual(calculateHintBonus(2), 0);
  });
});
