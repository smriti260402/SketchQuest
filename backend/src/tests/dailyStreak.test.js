const { describe, it } = require('node:test');
const assert = require('node:assert');
const { DAILY_REWARDS, STREAK_MILESTONES } = require('../constants/dailyChallenge');
const { daysBetween, formatDateKey, toDateOnly } = require('../utils/dates');
const { pickChallengeForDate } = require('../services/dailyChallengeService');

describe('daily rewards', () => {
  it('defines correct daily reward amounts', () => {
    assert.strictEqual(DAILY_REWARDS.coins, 200);
    assert.strictEqual(DAILY_REWARDS.diamonds, 5);
    assert.strictEqual(DAILY_REWARDS.xp, 100);
  });
});

describe('streak milestones', () => {
  it('defines milestone rewards', () => {
    assert.strictEqual(STREAK_MILESTONES[7].coins, 500);
    assert.strictEqual(STREAK_MILESTONES[30].diamonds, 25);
    assert.strictEqual(STREAK_MILESTONES[100].badge, 'Legendary Sketcher');
  });
});

describe('date utilities', () => {
  it('calculates days between dates', () => {
    const a = toDateOnly(new Date('2025-06-01'));
    const b = toDateOnly(new Date('2025-06-03'));
    assert.strictEqual(daysBetween(a, b), 2);
  });

  it('formats date keys consistently', () => {
    assert.strictEqual(formatDateKey(new Date('2025-06-06T15:00:00Z')), '2025-06-06');
  });
});

describe('challenge selection', () => {
  it('picks same challenge for same date', () => {
    const d = new Date('2025-06-06');
    const { CHALLENGE_POOL } = require('../constants/dailyChallenge');
    const key = formatDateKey(d);
    let hash = 0;
    for (let i = 0; i < key.length; i++) hash = (hash * 31 + key.charCodeAt(i)) >>> 0;
    const expected = CHALLENGE_POOL[hash % CHALLENGE_POOL.length];
    assert.deepStrictEqual(pickChallengeForDate(d), expected);
  });
});
