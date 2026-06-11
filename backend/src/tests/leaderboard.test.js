const { describe, it } = require('node:test');
const assert = require('node:assert');
const {
  MIN_GAMES_FOR_ACCURACY,
  getBadgesForRank,
  RANK_BADGES,
} = require('../constants/leaderboard');
const { startOfWeek, startOfMonth } = require('../utils/periods');

describe('leaderboard constants', () => {
  it('requires 10 games for accuracy leaderboard', () => {
    assert.strictEqual(MIN_GAMES_FOR_ACCURACY, 10);
  });

  it('awards legend badge for rank 1', () => {
    const badges = getBadgesForRank(1);
    assert.ok(badges.some((b) => b.id === 'legend'));
  });

  it('awards top 50 badge for rank 42', () => {
    const badges = getBadgesForRank(42);
    assert.ok(badges.some((b) => b.id === 'top50'));
    assert.ok(!badges.some((b) => b.id === 'elite'));
  });

  it('defines rank badge tiers', () => {
    assert.ok(RANK_BADGES.length >= 5);
  });
});

describe('period utilities', () => {
  it('week starts on Monday UTC', () => {
    const wed = new Date('2025-06-04T12:00:00Z');
    const start = startOfWeek(wed);
    assert.strictEqual(start.getUTCDay(), 1);
  });

  it('month starts on 1st UTC', () => {
    const mid = new Date('2025-06-15T12:00:00Z');
    const start = startOfMonth(mid);
    assert.strictEqual(start.getUTCDate(), 1);
  });
});
